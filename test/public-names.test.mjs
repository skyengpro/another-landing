import assert from 'node:assert/strict';
import {readdir, readFile} from 'node:fs/promises';
import test from 'node:test';
import {displayName, hasHostingHint, modelLabel, publicNames} from '../app/public-names.ts';

// Owner, 2026-12-07: never mention "our own hosted servers" on a public surface, and "Avoid inventions on the landing website".
// The gateway's id `whisper-large-v3-turbo-local` and its name "Whisper Large v3 Turbo (self-hosted)" say where a model runs. Every
// page takes a model's label, slug and printed id from app/public-names.ts; these tests fail when one of them carries a hint.

const snapshot = JSON.parse(await readFile(new URL('../content/models.snapshot.json', import.meta.url), 'utf8'));
const prices = JSON.parse(await readFile(new URL('../content/prices.default.json', import.meta.url), 'utf8'));
const priceOf = entry => prices.audioPerMillionSeconds[entry.id] ?? prices.charactersPerMillion[entry.id] ?? entry.pricing?.completion ?? null;

// What a hint looks like in public text: a hosting word, or an id with one.
const hint = /self[\s_-]?hosted|\bhosted\b|\blocal\b|on[\s_-]?prem|in[\s_-]?house/i;

function everyPublicString(models) {
  const names = publicNames(models);
  return [...names.values()].flatMap(naming => [naming.slug, naming.apiId ?? '', naming.name, modelLabel(naming, 'en'), modelLabel(naming, 'fr')]);
}

test('the hint pattern catches what the gateway writes', () => {
  for (const text of ['whisper-large-v3-turbo-local', 'Whisper Large v3 Turbo (self-hosted)', 'x (self hosted)', 'Model Local', 'm-on-prem', 'In-house Model']) assert.ok(hasHostingHint(text), text);
  for (const text of ['whisper-large-v3-turbo', 'Whisper Large v3 Turbo', 'localhost', 'qwen3-vl-2b-thinking', 'Locale']) assert.ok(!hasHostingHint(text), text);
});

test('no label, slug or printed id of the snapshot models carries a hosting hint', () => {
  const models = snapshot.data.map(entry => ({id: entry.id, name: entry.name, price: priceOf(entry)}));
  assert.ok(models.some(model => hint.test(model.id)), 'the snapshot still has a hinted id, so this test checks something');
  for (const value of everyPublicString(models)) assert.ok(!hint.test(value), `public text "${value}" says where a model runs`);
});

test('two models that share a name stay apart, by price, with distinct slugs and labels', () => {
  const names = publicNames([
    {id: 'whisper-large-v3-turbo', name: 'Whisper Large v3 Turbo', price: '4.329'},
    {id: 'whisper-large-v3-turbo-local', name: 'Whisper Large v3 Turbo (self-hosted)', price: '2.1645'},
  ]);
  const hosted = names.get('whisper-large-v3-turbo');
  const own = names.get('whisper-large-v3-turbo-local');
  assert.deepEqual(hosted, {apiId: 'whisper-large-v3-turbo', slug: 'whisper-large-v3-turbo', name: 'Whisper Large v3 Turbo', variant: null});
  assert.deepEqual(own, {apiId: null, slug: 'whisper-large-v3-turbo-2', name: 'Whisper Large v3 Turbo', variant: 'lower-price'});
  assert.equal(modelLabel(own, 'en'), 'Whisper Large v3 Turbo · lower price');
  assert.equal(modelLabel(own, 'fr'), 'Whisper Large v3 Turbo · prix réduit');
  assert.equal(modelLabel(hosted, 'en'), 'Whisper Large v3 Turbo');
});

test('names that prices cannot settle get a number, and every slug and label is unique', () => {
  const models = [
    {id: 'm', name: 'M', price: '1'},
    {id: 'm-local', name: 'M (local)', price: '1'},
    {id: 'm-self-hosted', name: 'M Self-Hosted', price: null},
  ];
  const names = publicNames(models);
  for (const locale of ['en', 'fr']) {
    const labels = [...names.values()].map(naming => modelLabel(naming, locale));
    assert.equal(new Set(labels).size, labels.length, labels.join(' | '));
  }
  const slugs = [...names.values()].map(naming => naming.slug);
  assert.equal(new Set(slugs).size, slugs.length, slugs.join(' | '));
  for (const value of everyPublicString(models)) assert.ok(!hint.test(value), value);
});

test('a lone hinted model gets its clean slug, and a name keeps what is not a hint', () => {
  assert.deepEqual(publicNames([{id: 'kokoro-82m-local', name: 'Kokoro 82M (local)', price: '1'}]).get('kokoro-82m-local'), {apiId: null, slug: 'kokoro-82m', name: 'Kokoro 82M', variant: null});
  assert.equal(displayName('Qwen3 235B A22B Instruct (2507)'), 'Qwen3 235B A22B Instruct (2507)');
  assert.equal(displayName('Whisper Large v3 Turbo (self-hosted)'), 'Whisper Large v3 Turbo');
});

// Pages print a model's id, name and link only through app/public-names.ts (by way of `labelOf`, `slug` and `apiId`).
test('no page prints a raw model id or name', async () => {
  const files = ['app/[locale]/pricing/page.tsx', 'app/[locale]/models/page.tsx', 'app/[locale]/models/[model]/page.tsx', 'app/[locale]/page.tsx', 'app/components/model-table.tsx', 'app/components/code.tsx', 'app/sitemap.ts'];
  for (const file of files) {
    const source = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /\{(?:model|m|other|longest|lowestInput)\.name\}|name: (?:model|m)\.name\b|\.name\)/, `${file} prints a raw name`);
    assert.doesNotMatch(source, /models\/\$\{(?:model|m|other)\.id\}|sku: (?:model|m)\.id\b|\{(?:model|m)\.id\}<|Curl\((?:model|m)\.id\)|\[m\.id,|key=\{(?:model|m|other)\.id\}/, `${file} prints a raw id (a React key is printed too, in the page's data)`);
  }
});

// MDX pages and code samples are written by hand: none may name a hinted id.
test('no hand-written content names a model id that says where it runs', async () => {
  const walk = async dir => (await Promise.all((await readdir(new URL(dir, import.meta.url), {withFileTypes: true}))
    .map(entry => entry.isDirectory() ? walk(`${dir}${entry.name}/`) : [`${dir}${entry.name}`]))).flat();
  const files = (await walk('../content/')).filter(path => /\.(mdx?|ts)$/.test(path));
  assert.ok(files.length > 10, `found ${files.length} content files`);
  for (const file of files) {
    const source = await readFile(new URL(file, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /\b[a-z0-9.]+(?:-[a-z0-9.]+)*-(?:local|self-?hosted)\b/, file);
  }
});
