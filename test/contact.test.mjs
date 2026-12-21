import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {check, clean, clientKey, createLimiter, limits, logLine, otlpLogs, sameOrigin, mediaType, topicFrom, topics} from '../app/contact.ts';

const now = 1_800_000_000_000;
const good = {name: 'Ada Ngo', email: 'ada@example.com', company: 'Acme', topic: 'on-prem', message: 'We want models on our own servers.', locale: 'fr', website: '', rendered: String(now - 10_000)};
const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('a good form is accepted and cleaned', () => {
  const result = check(good, now);
  assert.equal(result.ok, true);
  assert.equal(result.honeypot, false);
  assert.deepEqual(result.fields, {name: 'Ada Ngo', email: 'ada@example.com', company: 'Acme', topic: 'on-prem', message: 'We want models on our own servers.', locale: 'fr'});
});

test('the company is optional, and an unknown locale falls back to English', () => {
  const result = check({...good, company: undefined, locale: 'de'}, now);
  assert.equal(result.ok, true);
  assert.equal(result.fields.company, '');
  assert.equal(result.fields.locale, 'en');
});

test('validation: lengths, email shape, topic list and types', () => {
  const code = patch => { const r = check({...good, ...patch}, now); return r.ok ? 'ok' : r.code; };
  assert.equal(code({name: ''}), 'name');
  assert.equal(code({name: 'x'.repeat(limits.name + 1)}), 'name');
  assert.equal(code({email: 'not-an-email'}), 'email');
  assert.equal(code({email: 'a@b'}), 'email');
  assert.equal(code({email: 'a@@b.co'}), 'email');
  assert.equal(code({email: `${'a'.repeat(250)}@b.co`}), 'email');
  assert.equal(code({company: 'x'.repeat(limits.company + 1)}), 'company');
  assert.equal(code({topic: 'sales'}), 'topic');
  assert.equal(code({topic: ''}), 'topic');
  assert.equal(code({message: 'short'}), 'message');
  assert.equal(code({message: 'x'.repeat(limits.message)}), 'ok');
  assert.equal(code({message: 'x'.repeat(limits.message + 1)}), 'message');
  assert.equal(code({name: ['a']}), 'invalid');
  assert.equal(code({message: {a: 1}}), 'invalid');
  assert.equal(code({email: undefined}), 'invalid');
  for (const topic of topics) assert.equal(code({topic}), 'ok', topic);
});

test('the honeypot: a filled hidden field is thanked and flagged, never validated or logged', () => {
  const result = check({...good, website: 'http://spam.example', name: '', email: 'x'}, now);
  assert.equal(result.ok, true);
  assert.equal(result.honeypot, true);
});

test('the minimum fill time: too fast, missing, unreadable or from the future is refused', () => {
  const code = rendered => { const r = check({...good, rendered}, now); return r.ok ? 'ok' : r.code; };
  assert.equal(code(String(now - 1000)), 'too_fast');
  assert.equal(code(String(now - limits.minFillMs + 1)), 'too_fast');
  assert.equal(code(String(now - limits.minFillMs)), 'ok');
  assert.equal(code(String(now - 3 * 86_400_000)), 'ok');
  assert.equal(code(''), 'invalid');
  assert.equal(code('abc'), 'invalid');
  assert.equal(code(String(now + 3_600_000)), 'invalid');
});

test('control characters are stripped, so a field cannot inject into the log line', () => {
  assert.equal(clean('Ada\r\nINJECTED {"event":"x"}\u0000\u001b[31m'), 'Ada INJECTED {"event":"x"} [31m');
  assert.equal(clean('a‮b​c d'), 'a b c d');
  assert.equal(clean('line one\r\n\r\n\r\n\r\nline two\tend', true), 'line one\n\nline two end');
  const result = check({...good, name: 'Ada\n{"event":"contact.submitted","topic":"fake"}', message: 'Hello there, friend.\n\u0007bell\u001b[2J', company: 'A\u0000B'}, now);
  assert.equal(result.ok, true);
  const line = logLine(result.fields, new Date(now));
  assert.equal(line.includes('\n'), false, 'one line');
  assert.equal(/[\u0000-\u001f]/.test(line), false, 'no raw control character');
  const parsed = JSON.parse(line);
  assert.equal(parsed.event, 'contact.submitted', 'the injected event is text inside `name`, not a key');
  assert.equal(parsed.topic, 'on-prem');
  assert.equal(Object.keys(parsed).join(), 'event,topic,name,email,company,message,locale,ts');
});

test('the log line has the stable event key and the fields, and no address', () => {
  const line = logLine(check(good, now).fields, new Date(now));
  const parsed = JSON.parse(line);
  assert.deepEqual(Object.keys(parsed), ['event', 'topic', 'name', 'email', 'company', 'message', 'locale', 'ts']);
  assert.equal(parsed.ts, new Date(now).toISOString());
  assert.doesNotMatch(line, /\b\d{1,3}(\.\d{1,3}){3}\b/);
  const otlp = otlpLogs(check(good, now).fields, line, new Date(now));
  const record = otlp.resourceLogs[0].scopeLogs[0].logRecords[0];
  assert.equal(record.body.stringValue, line);
  assert.equal(record.attributes.find(a => a.key === 'event').value.stringValue, 'contact.submitted');
});

test('rate limit: per client, per pod, expiry, and a full table fails closed', () => {
  const limiter = createLimiter({perClient: 3, perPod: 2, windowMs: 1000, maxClients: 2});
  assert.equal(limiter.allow('a', 0), true);
  assert.equal(limiter.allow('a', 1), true);
  assert.equal(limiter.allow('a', 2), true);
  assert.equal(limiter.allow('a', 3), false, 'the fourth call of one client');
  assert.equal(limiter.allow('b', 3), true, 'another client is not affected');
  assert.equal(limiter.allow('c', 4), false, 'a third client does not fit the table: fail closed');
  assert.equal(limiter.allow('a', 1500), true, 'the window has passed');
  assert.equal(limiter.accepted(0), true);
  assert.equal(limiter.accepted(1), true);
  assert.equal(limiter.accepted(2), false, 'the pod has taken its share');
  assert.equal(limiter.accepted(1500), true);
});

test('the client key is the entry the nearest proxy wrote, not the one the caller chose', () => {
  assert.equal(clientKey('6.6.6.6, 203.0.113.9', 1), '203.0.113.9');
  assert.equal(clientKey('203.0.113.9', 1), '203.0.113.9');
  assert.equal(clientKey('203.0.113.9, 10.0.0.1', 2), '203.0.113.9');
  assert.equal(clientKey(null, 1), 'unknown');
  assert.equal(clientKey('', 1), 'unknown');
});

test('origin: only the site itself, and localhost in development', () => {
  const site = 'https://another.camer.digital';
  assert.equal(sameOrigin(site, site, false), true);
  assert.equal(sameOrigin(null, site, false), false, 'no Origin header');
  assert.equal(sameOrigin('https://evil.example', site, false), false);
  assert.equal(sameOrigin('https://another.camer.digital.evil.example', site, false), false);
  assert.equal(sameOrigin('http://another.camer.digital', site, false), false);
  assert.equal(sameOrigin('null', site, false), false);
  assert.equal(sameOrigin('http://localhost:3000', site, false), false);
  assert.equal(sameOrigin('http://localhost:3000', site, true), true);
  assert.equal(mediaType('Application/JSON; charset=utf-8'), 'application/json');
  assert.equal(mediaType(null), '');
});

test('the route refuses other origins, other content types and big bodies, writes one line, and adds no secret', async () => {
  const route = await read('app/api/contact/route.ts');
  assert.match(route, /sameOrigin\(request\.headers\.get\('origin'\), siteUrl,/);
  assert.match(route, /status: 403/);
  assert.match(route, /status: 415/);
  assert.match(route, /status: 413/);
  assert.match(route, /readCapped\(request, limits\.bodyBytes\)/);
  assert.equal(route.match(/logLine\(/g)?.length, 1, 'one log line for a submission');
  assert.doesNotMatch(route, /console\.log|JSON\.stringify\(\{event: 'contact\.submitted'/);
  assert.doesNotMatch(route, /x-forwarded-for[^;]*(logLine|stdout)/i, 'the client address is a key, never logged');
  assert.doesNotMatch(route, /process\.env\.[A-Z_]*(KEY|SECRET|TOKEN|PASSWORD|SALT)/);
  assert.match(route, /export function GET/);
});

test('the contact page: labels on every control, errors with role alert, a plain post, a honeypot, no inline style', async () => {
  const page = await read('app/[locale]/contact/page.tsx');
  assert.match(page, /<form className="form" method="post" action="\/api\/contact"/);
  for (const id of ['c-name', 'c-email', 'c-company', 'c-topic', 'c-message', 'c-website']) assert.ok(page.includes(`htmlFor="${id}"`) && page.includes(`id="${id}"`), id);
  assert.match(page, /role="alert"/);
  assert.match(page, /name="website"/);
  assert.match(page, /name="rendered"/);
  assert.doesNotMatch(page, /\sstyle=|useState/);
});

test('every talk-to-us call to action points at the contact page', async () => {
  assert.match(await read('app/components/ui.tsx'), /href=\{`\/\$\{locale\}\/contact`\} data-cta="contact"/);
  assert.match(await read('app/[locale]/solutions/page.tsx'), /<p>\{t\.ctaBody\}<\/p><ContactButton/);
  assert.match(await read('app/sitemap.ts'), /'\/contact'/);
  assert.match(await read('app/components/site-footer.tsx'), /'\/contact'/);
});

test('a link can preselect a topic, and only one from the list', () => {
  assert.ok(topics.includes('account-deletion'), 'an account can be asked to be deleted through the form');
  assert.equal(topicFrom('account-deletion'), 'account-deletion');
  assert.equal(topicFrom('sales'), '');
  assert.equal(topicFrom(undefined), '');
  assert.equal(topicFrom(['press']), '');
});
