#!/usr/bin/env node
// Refreshes content/models.snapshot.json from the gateway's public model list.
// The site falls back to this snapshot when the gateway does not answer (app/models.ts).
//
//   npm run models:sync
//
// Node standard library only. Exits 1 with a message and writes nothing on any failure.

import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const defaultOrigin = 'https://api.another.camer.digital';
const origin = process.env.API_ORIGIN?.trim() || defaultOrigin;
const source = `${origin}/openai/v1/models`;
const target = fileURLToPath(new URL('../content/models.snapshot.json', import.meta.url));

function fail(message) {
  console.error(`models:sync failed: ${message}`);
  process.exit(1);
}

let body;
try {
  const response = await fetch(source, {headers: {accept: 'application/json'}, signal: AbortSignal.timeout(10_000)});
  if (!response.ok) fail(`${source} answered ${response.status}`);
  body = await response.json();
} catch (error) {
  fail(`could not read ${source}: ${error.message}`);
}

const data = body?.data;
if (!Array.isArray(data) || data.length === 0) fail('the answer has no non-empty "data" array');
data.forEach((entry, index) => {
  if (typeof entry?.id !== 'string' || entry.id === '') fail(`entry ${index} has no string "id"`);
  if (typeof entry?.name !== 'string') fail(`entry ${index} (${entry.id}) has no string "name"`);
});

const fetchedAt = new Date().toISOString().slice(0, 10);
await writeFile(target, `${JSON.stringify({source, fetchedAt, data}, null, 2)}\n`);
console.log(`wrote ${data.length} models from ${source} to ${target}`);
