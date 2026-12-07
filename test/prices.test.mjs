import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, utimes, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {parsePrices, readPrices} from '../app/prices-file.ts';

// Owner, 2026-12-07: "We might make the prices configurable without touching the code." The speech and voice prices are read from
// the JSON file at PRICES_FILE at run time (app/prices.ts); the shipped file is the fallback.

const shipped = JSON.parse(await readFile(new URL('../content/prices.default.json', import.meta.url), 'utf8'));
const fallback = parsePrices(shipped).prices;
const good = {asOf: '2026-12-08', audioPerMillionSeconds: {'whisper-large-v3-turbo': '5'}, charactersPerMillion: {'qwen3-tts': '27.5'}};

test('the shipped prices are valid and keep the values the site had', () => {
  assert.ok(fallback, 'content/prices.default.json passes its own schema');
  assert.deepEqual(fallback.audioPerMillionSeconds, {'whisper-large-v3-turbo': '4.329', 'qwen3-asr-1.7b': '9.75', 'voxtral-mini-3b': '21.66671', 'whisper-large-v3-turbo-local': '2.1645'});
  assert.deepEqual(fallback.charactersPerMillion, {'chatterbox-multilingual': '1.3', 'kokoro-82m': '1.287', 'qwen3-tts': '26'});
});

test('the schema accepts a good file and refuses every wrong shape', () => {
  assert.ok(parsePrices(good).prices);
  const bad = [
    null, [], 'x', {}, {...good, asOf: 'yesterday'}, {...good, extra: 1},
    {...good, audioPerMillionSeconds: []}, {...good, audioPerMillionSeconds: {'Whisper': '1'}},
    {...good, audioPerMillionSeconds: {a: 1}}, {...good, audioPerMillionSeconds: {a: '0'}}, {...good, audioPerMillionSeconds: {a: '-1'}},
    {...good, charactersPerMillion: {a: 'free'}}, {...good, charactersPerMillion: {a: 'NaN'}}, {...good, charactersPerMillion: {a: 'Infinity'}},
    {...good, charactersPerMillion: Object.fromEntries(Array.from({length: 201}, (_, i) => [`m${i}`, '1']))},
  ];
  for (const value of bad) assert.ok(parsePrices(value).error, JSON.stringify(value)?.slice(0, 80));
});

test('a price file is read at run time, and a change shows without a restart', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'prices-'));
  const path = join(dir, 'prices.json');
  try {
    assert.equal(await readPrices(undefined, fallback), fallback, 'no path: the shipped prices');
    await writeFile(path, JSON.stringify(good));
    assert.deepEqual((await readPrices(path, fallback)).audioPerMillionSeconds, good.audioPerMillionSeconds);
    await writeFile(path, JSON.stringify({...good, audioPerMillionSeconds: {'whisper-large-v3-turbo': '6'}}));
    await utimes(path, new Date(), new Date(Date.now() + 5000));
    assert.equal((await readPrices(path, fallback)).audioPerMillionSeconds['whisper-large-v3-turbo'], '6');
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

test('a missing, broken, invalid or oversize file falls back to the shipped prices and never throws', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'prices-'));
  const warn = console.warn;
  const lines = [];
  console.warn = line => lines.push(line);
  try {
    assert.equal(await readPrices(join(dir, 'absent.json'), fallback), fallback);
    for (const [name, content] of [['syntax.json', '{'], ['shape.json', '{"asOf":"2026-12-08"}'], ['big.json', ' '.repeat(70 * 1024)], ['extra.json', JSON.stringify({...good, secret: 'x'})]]) {
      const path = join(dir, name);
      await writeFile(path, content);
      assert.equal(await readPrices(path, fallback), fallback, name);
    }
    assert.equal(await readPrices(dir, fallback), fallback, 'a directory');
    assert.ok(lines.length >= 5 && lines.every(line => line.startsWith('prices: ')), 'each problem logs one line');
  } finally {
    console.warn = warn;
    await rm(dir, {recursive: true, force: true});
  }
});

test('the site reads its speech and voice prices from the file, and holds none in code', async () => {
  const models = await readFile(new URL('../app/models.ts', import.meta.url), 'utf8');
  assert.match(models, /await getPrices\(\)/);
  assert.ok(!/audioPrices|voicePrices/.test(models), 'no price table in app/models.ts');
  const prices = await readFile(new URL('../app/prices.ts', import.meta.url), 'utf8');
  assert.match(prices, /process\.env\.PRICES_FILE/);
});
