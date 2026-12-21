// The contact form's rules: validation, cleaning, the rate limit and the log line. No imports, so the unit tests load this file
// as it is (test/contact.test.mjs). The route handler (app/api/contact/route.ts) and the page call it; docs/contact.md explains it.

export const topics = ['products', 'on-prem', 'partnership', 'press', 'account-deletion', 'other'] as const;
export type Topic = (typeof topics)[number];

/** The topic a link preselects (`/contact?topic=…`), or '' for none: only a topic of the list, given once. */
export function topicFrom(value: unknown): Topic | '' {
  return typeof value === 'string' && isTopic(value) ? value : '';
}

export const limits = {
  name: 100,
  email: 254,
  company: 120,
  messageMin: 10,
  message: 4000,
  // The whole body: 4,000 characters can be 36 KB once percent-encoded, plus the other fields.
  bodyBytes: 64 * 1024,
  // The form is not accepted sooner than this after the page was made.
  minFillMs: 3000,
} as const;

export type Fields = {name: string; email: string; company: string; topic: Topic; message: string; locale: 'en' | 'fr'};
export type ErrorCode = 'invalid' | 'name' | 'email' | 'company' | 'topic' | 'message' | 'too_fast' | 'rate';
export type Checked = {ok: true; fields: Fields; honeypot: boolean} | {ok: false; code: ErrorCode};

const isTopic = (value: string): value is Topic => (topics as readonly string[]).includes(value);

// Control characters (Cc), format characters such as bidi overrides and zero-width marks (Cf), and the line and paragraph
// separators (Zl, Zp) never reach a log line. A newline is the one control character a message keeps, as "\n"; JSON escapes it.
const strip = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;

export function clean(value: string, multiline = false): string {
  const text = value.normalize('NFC');
  const out = multiline
    ? text.replace(/\r\n?|\u0085/g, '\n').split('\n').map(line => line.replace(strip, ' ').replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n')
    : text.replace(strip, ' ').replace(/\s+/g, ' ');
  return out.trim();
}

// One `@`, no space, a dot in the domain. A real check is the reply bouncing; this only catches typing slips.
const emailShape = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

const text = (value: unknown): string | null => (typeof value === 'string' ? value : null);

/** Checks a submitted form, given as a plain record of strings (an urlencoded body or a JSON object). Never throws. */
export function check(raw: Record<string, unknown>, now: number): Checked {
  const fields = {name: text(raw.name), email: text(raw.email), company: text(raw.company ?? ''), topic: text(raw.topic), message: text(raw.message), locale: text(raw.locale ?? 'en'), website: text(raw.website ?? ''), rendered: text(raw.rendered ?? '')};
  if (fields.name === null || fields.email === null || fields.company === null || fields.topic === null || fields.message === null || fields.locale === null || fields.website === null || fields.rendered === null) return {ok: false, code: 'invalid'};
  const locale = fields.locale === 'fr' ? 'fr' : 'en';
  // The honeypot: a person never sees this field. A bot that fills it is thanked and dropped, so it learns nothing.
  if (fields.website.trim() !== '') return {ok: true, honeypot: true, fields: {name: '', email: '', company: '', topic: 'other', message: '', locale}};
  const renderedAt = Number(fields.rendered);
  if (!Number.isFinite(renderedAt) || renderedAt <= 0 || renderedAt > now + 60_000) return {ok: false, code: 'invalid'};
  if (now - renderedAt < limits.minFillMs) return {ok: false, code: 'too_fast'};
  const name = clean(fields.name);
  const email = clean(fields.email).replace(/ /g, '');
  const company = clean(fields.company);
  const message = clean(fields.message, true);
  const topic = fields.topic.trim();
  if (name.length < 1 || name.length > limits.name) return {ok: false, code: 'name'};
  if (email.length > limits.email || !emailShape.test(email)) return {ok: false, code: 'email'};
  if (company.length > limits.company) return {ok: false, code: 'company'};
  if (!isTopic(topic)) return {ok: false, code: 'topic'};
  if (message.length < limits.messageMin || message.length > limits.message) return {ok: false, code: 'message'};
  return {ok: true, honeypot: false, fields: {name, email, company, topic, message, locale}};
}

/**
 * The one line a submission writes to stdout. `event` is the stable key the alert matches. It carries no address of the sender's
 * machine. `JSON.stringify` escapes every quote and newline, so a field cannot start a second line or a second key.
 */
export function logLine(fields: Fields, now: Date): string {
  return JSON.stringify({event: 'contact.submitted', topic: fields.topic, name: fields.name, email: fields.email, company: fields.company, message: fields.message, locale: fields.locale, ts: now.toISOString()});
}

/**
 * The same submission as an OpenTelemetry log record (OTLP/HTTP JSON), for the collector's internal receiver. The pod's stdout is not
 * collected in this cluster, so this is how the line reaches the log store. Its body is the stdout line; the fields are attributes too,
 * so the store can filter on `event`.
 */
export function otlpLogs(fields: Fields, line: string, now: Date): object {
  const text = (key: string, value: string) => ({key, value: {stringValue: value}});
  return {resourceLogs: [{
    resource: {attributes: [text('service.name', 'another-landing')]},
    scopeLogs: [{scope: {name: 'another-landing.contact'}, logRecords: [{
      timeUnixNano: String(now.getTime() * 1_000_000), severityNumber: 9, severityText: 'INFO', body: {stringValue: line},
      attributes: [text('event', 'contact.submitted'), text('topic', fields.topic), text('name', fields.name), text('email', fields.email), text('company', fields.company), text('message', fields.message), text('locale', fields.locale)],
    }]}],
  }]};
}

// ---- The rate limit -----------------------------------------------------------------------------------------------------------
// In memory, so it holds for one pod. With n pods the real limit is up to n times these numbers. It is a brake on a script, not a
// quota. The limits: `perClient` calls in `windowMs` for one client, and `perPod` accepted messages in `windowMs` for the whole pod,
// which also bounds the log volume and the alert noise.

export type Limiter = {allow(client: string, now: number): boolean; accepted(now: number): boolean};

export function createLimiter(options: {perClient: number; perPod: number; windowMs: number; maxClients: number}): Limiter {
  const clients = new Map<string, number[]>();
  let accepted: number[] = [];
  const fresh = (times: number[], now: number) => times.filter(time => now - time < options.windowMs);
  return {
    // Counts a call by `client`. False when it is over its limit. A full table refuses new clients: it fails closed.
    allow(client, now) {
      if (clients.size >= options.maxClients) {
        for (const [key, times] of clients) {
          const live = fresh(times, now);
          if (live.length === 0) clients.delete(key); else clients.set(key, live);
        }
        if (clients.size >= options.maxClients && !clients.has(client)) return false;
      }
      const live = fresh(clients.get(client) ?? [], now);
      if (live.length >= options.perClient) { clients.set(client, live); return false; }
      live.push(now);
      clients.set(client, live);
      return true;
    },
    // Counts one accepted message for the pod. False when the pod has taken its share.
    accepted(now) {
      accepted = fresh(accepted, now);
      if (accepted.length >= options.perPod) return false;
      accepted.push(now);
      return true;
    },
  };
}

/**
 * The client a call is counted under: the address `hops` entries from the right of X-Forwarded-For (1 is the one the nearest proxy
 * wrote, so a caller cannot choose it). The address is a map key in memory. It is never logged and never stored.
 */
export function clientKey(forwardedFor: string | null, hops: number): string {
  const parts = (forwardedFor ?? '').split(',').map(part => part.trim()).filter(Boolean);
  return parts[parts.length - Math.max(1, hops)] ?? 'unknown';
}

/** The origin a form post may come from: the site's own. In development, localhost too. */
export function sameOrigin(origin: string | null, site: string, development: boolean): boolean {
  if (origin === null) return false;
  if (origin === site) return true;
  return development && /^http:\/\/localhost(:\d+)?$/.test(origin);
}

export const mediaTypes = ['application/x-www-form-urlencoded', 'application/json'] as const;

/** The media type of a Content-Type header, in lower case, without parameters. */
export function mediaType(header: string | null): string {
  return (header ?? '').split(';')[0].trim().toLowerCase();
}
