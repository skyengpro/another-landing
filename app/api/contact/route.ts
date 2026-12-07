import {check, clientKey, createLimiter, limits, logLine, otlpLogs, mediaType, sameOrigin, type ErrorCode} from '../../contact';
import {siteUrl} from '../../site';

// The contact form posts here. A plain form works without JavaScript: the answer is a redirect to the page, which shows the
// thank-you or the error. A caller that sends `Accept: application/json` gets JSON and the real status instead.
// Rules, threats and the log line: docs/contact.md.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Per pod, in memory: with n pods the real limit is up to n times these. 5 calls from one client and 100 accepted messages for the
// whole pod in 10 minutes. `maxClients` bounds the memory; a full table refuses new clients.
const limiter = createLimiter({perClient: 5, perPod: 100, windowMs: 10 * 60_000, maxClients: 10_000});
// A rejected call writes a short line with no content, at most 20 a minute, so a flood cannot flood the log.
const rejects = createLimiter({perClient: 20, perPod: 20, windowMs: 60_000, maxClients: 1});

// How many entries from the right of X-Forwarded-For are our own proxies. 1 when one proxy sits in front of the pod.
const hops = Number.parseInt(process.env.CONTACT_PROXY_HOPS ?? '1', 10) || 1;

// The collector's OTLP/HTTP logs address, in the cluster (for example http://ingest-collector-internal.another-telemetry.svc.cluster.local:4318/v1/logs). Unset: stdout only.
const otlpUrl = process.env.CONTACT_OTLP_LOGS_URL?.trim() || undefined;

function reject(reason: string, now: number) {
  if (rejects.accepted(now)) process.stdout.write(`${JSON.stringify({event: 'contact.rejected', reason, ts: new Date(now).toISOString()})}\n`);
}

const statuses: Record<ErrorCode, number> = {invalid: 400, name: 422, email: 422, company: 422, topic: 422, message: 422, too_fast: 429, rate: 429};

function answer(wantsJson: boolean, locale: 'en' | 'fr', outcome: 'sent' | ErrorCode): Response {
  if (wantsJson) return Response.json(outcome === 'sent' ? {ok: true} : {ok: false, error: outcome}, {status: outcome === 'sent' ? 200 : statuses[outcome], headers: {'Cache-Control': 'no-store', ...(outcome === 'rate' ? {'Retry-After': '600'} : {})}});
  const query = outcome === 'sent' ? 'sent=1' : `error=${outcome}`;
  // 303: the browser follows with a GET, so a reload never posts the form again.
  return new Response(null, {status: 303, headers: {Location: `/${locale}/contact?${query}`, 'Cache-Control': 'no-store'}});
}

// Reads at most `limit` bytes; null when the body is longer.
async function readCapped(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  return new TextDecoder('utf-8', {fatal: false}).decode(Buffer.concat(chunks));
}

export async function POST(request: Request): Promise<Response> {
  const now = Date.now();
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  // Cross-site posts: the browser always sends Origin on a form post, and a page of another site cannot change it.
  if (!sameOrigin(request.headers.get('origin'), siteUrl, process.env.NODE_ENV !== 'production')) { reject('origin', now); return new Response('Forbidden', {status: 403}); }
  const type = mediaType(request.headers.get('content-type'));
  if (type !== 'application/x-www-form-urlencoded' && type !== 'application/json') { reject('content_type', now); return new Response('Unsupported Media Type', {status: 415, headers: {Accept: 'application/x-www-form-urlencoded, application/json'}}); }
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(declared) && declared > limits.bodyBytes) { reject('too_large', now); return new Response('Payload Too Large', {status: 413}); }

  if (!limiter.allow(clientKey(request.headers.get('x-forwarded-for'), hops), now)) { reject('rate_limited', now); return answer(wantsJson, 'en', 'rate'); }

  const body = await readCapped(request, limits.bodyBytes);
  if (body === null) { reject('too_large', now); return new Response('Payload Too Large', {status: 413}); }
  let raw: Record<string, unknown>;
  try {
    const parsed: unknown = type === 'application/json' ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(body));
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('not an object');
    raw = parsed as Record<string, unknown>;
  } catch {
    reject('unreadable', now);
    return answer(wantsJson, 'en', 'invalid');
  }

  const result = check(raw, now);
  const locale = result.ok ? result.fields.locale : raw.locale === 'fr' ? 'fr' : 'en';
  if (!result.ok) { reject(result.code, now); return answer(wantsJson, locale, result.code); }
  // A filled honeypot gets the same thank-you as a person, and writes no message.
  if (result.honeypot) { reject('honeypot', now); return answer(wantsJson, locale, 'sent'); }
  if (!limiter.accepted(now)) { reject('pod_limit', now); return answer(wantsJson, locale, 'rate'); }

  // The one line the alert matches. It is written after every check and before the answer.
  const line = logLine(result.fields, new Date(now));
  process.stdout.write(`${line}\n`);
  // Also to the collector, when the deployment names one. A failure never fails the visitor's call: the stdout line is written.
  if (otlpUrl) void fetch(otlpUrl, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(otlpLogs(result.fields, line, new Date(now))), signal: AbortSignal.timeout(2000)}).catch(() => reject('otlp_failed', Date.now()));
  return answer(wantsJson, locale, 'sent');
}

// Any other method: nothing to show.
export function GET(): Response {
  return new Response('Method Not Allowed', {status: 405, headers: {Allow: 'POST'}});
}
