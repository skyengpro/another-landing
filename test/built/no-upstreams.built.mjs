import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {readdir, readFile} from 'node:fs/promises';
import test from 'node:test';

// Owner, 2026-12-07: "I said never to mention the upstreams (DeepInfra, our own hosted servers,...)", "Remove the USD from the
// website". Run after `next build`: it reads every page the build wrote and fails on a forbidden word.

const out = new URL('../../.next/server/app/', import.meta.url);

async function walk(url, files = []) {
  for (const entry of await readdir(url, {withFileTypes: true})) {
    const child = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, url);
    if (entry.isDirectory()) await walk(child, files);
    else files.push(child);
  }
  return files;
}

const pages = existsSync(out) ? (await walk(out)).filter(file => /\.(html|rsc|xml|body)$/.test(file.pathname)) : [];

test('the build wrote the pages of both languages', () => {
  assert.ok(pages.length > 50, `found ${pages.length} built files: run npm run build first`);
  for (const path of ['en.html', 'fr.html', 'en/pricing.html', 'fr/pricing.html', 'en/models.html']) assert.ok(existsSync(new URL(path, out)), path);
  assert.ok(!existsSync(new URL('en/providers.html', out)), 'there is no providers page');
});

const words = [/deepinfra/i, /llama\.cpp/i, /whisper\.cpp/i, /ssegning/i, /self-hosted/i, /\bUSD\b/, /US dollars?/i, /href="[^"]*\/providers/, /\\?"\/(en|fr)\/providers/];

test('no built page names an upstream, links /providers or shows USD', async () => {
  for (const page of pages) {
    const html = await readFile(page, 'utf8');
    for (const word of words) assert.ok(!word.test(html), `${page.pathname} matches ${word}`);
  }
});

// Code samples (<pre>) are left out: a shell sample such as awk's `$2` is code, not a price.
test('no built page shows a dollar price', async () => {
  for (const page of pages.filter(file => file.pathname.endsWith('.html'))) {
    const visible = (await readFile(page, 'utf8')).replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ');
    assert.ok(!/\$\s?\d|\d\s?\$/.test(visible), `${page.pathname} shows a dollar price`);
  }
});
