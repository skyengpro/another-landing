#!/usr/bin/env node
// Refreshes content/models.snapshot.json from the gateway's public model list.
// The site falls back to this snapshot when the gateway does not answer (app/models.ts).
//
//   npm run models:sync
//
// A developer tool: it runs by hand, never at build or run time. Node standard library only.
// Nothing from the network is written as it came. Every entry is rebuilt from an allowlist of the fields the site reads
// (`normalise` in app/models.ts), each checked against a pattern, a set or a length cap; anything else is dropped.
// The output path is fixed. Exits 1 with a message and writes nothing on any failure.

import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const defaultOrigin = 'https://api.another.camer.digital';
const maxBytes = 1024 * 1024;
const maxEntries = 200;

const modalities = new Set(['text', 'file', 'audio', 'image', 'video']);
const efforts = new Set(['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']);
const target = fileURLToPath(new URL('../content/models.snapshot.json', import.meta.url));

function fail(message) {
  console.error(`models:sync failed: ${message}`);
  process.exit(1);
}

// Same rule as `origin()` in app/site.ts: an https origin, written without a path; anything else is refused.
function httpsOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.origin === value.replace(/\/$/, '') ? url.origin : null;
  } catch {
    return null;
  }
}

const requested = process.env.API_ORIGIN?.trim();
const origin = requested ? httpsOrigin(requested) : defaultOrigin;
if (!origin) fail('API_ORIGIN must be an https origin, such as https://api.example.com');
const source = `${origin}/openai/v1/models`;

// ---- Validators: each returns a clean value, or undefined when the input is not acceptable. --------------------------------

const isObject = value => typeof value === 'object' && value !== null && !Array.isArray(value);
// No control characters (C0, DEL, C1) and no line or paragraph separators.
const hasControl = text => /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(text);
const text = (value, max) => (typeof value === 'string' && value.length <= max && !hasControl(value) ? value : undefined);
const matching = (value, pattern, max) => (typeof value === 'string' && value.length <= max && pattern.test(value) ? value : undefined);
const count = value => (Number.isSafeInteger(value) && value >= 0 ? value : undefined);
const list = (value, accept, max = 20) =>
  Array.isArray(value) ? value.slice(0, max).filter(item => typeof item === 'string' && accept(item)) : [];

function modalityList(value) {
  return [...new Set(list(value, item => modalities.has(item)))];
}

// "text+file->text": a plus-joined list of allowed modalities, an arrow, another list.
function modality(value, inputs, outputs) {
  const side = part => part.length > 0 && part.split('+').every(item => modalities.has(item));
  if (typeof value === 'string' && value.length <= 60) {
    const [from, to, ...rest] = value.split('->');
    if (rest.length === 0 && to !== undefined && side(from) && side(to)) return value;
  }
  return `${inputs.join('+')}->${outputs.join('+')}`;
}

function price(value) {
  return matching(value, /^\d+(\.\d+)?$/, 40);
}

function rebuild(raw) {
  if (!isObject(raw)) return null;
  const id = matching(raw.id, /^[a-z0-9][a-z0-9.\-]*$/, 100);
  const name = text(raw.name, 200)?.replace(/\s*\((?:self-hosted|self hosted|hosted|local|on-prem|on-premises?)[^)]*\)\s*$/i, '');
  if (id === undefined || name === undefined) return null;

  const architecture = isObject(raw.architecture) ? raw.architecture : {};
  const input_modalities = modalityList(architecture.input_modalities);
  const output_modalities = modalityList(architecture.output_modalities);

  const pricing = isObject(raw.pricing) ? raw.pricing : {};
  const top = isObject(raw.top_provider) ? raw.top_provider : {};

  let reasoning = null;
  if (isObject(raw.reasoning)) {
    reasoning = {
      mandatory: raw.reasoning.mandatory === true,
      default_enabled: raw.reasoning.default_enabled === true,
      supported_efforts: [...new Set(list(raw.reasoning.supported_efforts, item => efforts.has(item)))],
    };
    if (typeof raw.reasoning.default_effort === 'string' && efforts.has(raw.reasoning.default_effort)) {
      reasoning.default_effort = raw.reasoning.default_effort;
    }
  }

  return {
    architecture: {input_modalities, modality: modality(architecture.modality, input_modalities, output_modalities), output_modalities},
    context_length: count(raw.context_length) ?? 0,
    hugging_face_id: matching(raw.hugging_face_id, /^[\w.-]+\/[\w.-]+$/, 200) ?? null,
    id,
    is_open_weight: raw.is_open_weight === true,
    name,
    pricing: {
      completion: price(pricing.completion) ?? '0',
      input_cache_read: price(pricing.input_cache_read) ?? '0',
      prompt: price(pricing.prompt) ?? '0',
    },
    reasoning,
    supported_parameters: [...new Set(list(raw.supported_parameters, item => /^[a-z_]+$/.test(item) && item.length <= 60, 100))],
    top_provider: {max_completion_tokens: count(top.max_completion_tokens) ?? 0},
  };
}

// ---- Fetch, with a size cap before anything is parsed. ----------------------------------------------------------------------

async function readCapped(response) {
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) fail(`${source} is larger than ${maxBytes} bytes`);
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > maxBytes) fail(`${source} is larger than ${maxBytes} bytes`);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

let body;
try {
  const response = await fetch(source, {headers: {accept: 'application/json'}, redirect: 'error', signal: AbortSignal.timeout(10_000)});
  if (!response.ok) fail(`${source} answered ${response.status}`);
  body = JSON.parse(await readCapped(response));
} catch (error) {
  fail(`could not read ${source}: ${error.message}`);
}

const data = body?.data;
if (!Array.isArray(data) || data.length === 0) fail('the answer has no non-empty "data" array');
if (data.length > maxEntries) fail(`the answer has ${data.length} entries; at most ${maxEntries} are accepted`);

const seen = new Set();
const models = [];
for (const raw of data) {
  const model = rebuild(raw);
  if (model && !seen.has(model.id)) {
    seen.add(model.id);
    models.push(model);
  }
}
if (models.length === 0) fail('no entry passed validation');
if (models.length < data.length) console.warn(`models:sync: dropped ${data.length - models.length} invalid or repeated entries`);

const fetchedAt = new Date().toISOString().slice(0, 10);
await writeFile(target, `${JSON.stringify({source, fetchedAt, data: models}, null, 2)}\n`);
console.log(`wrote ${models.length} models from ${source} to ${target}`);
