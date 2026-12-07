import assert from 'node:assert/strict';
import {readdir, readFile} from 'node:fs/promises';
import test from 'node:test';

// Owner, 2026-12-07: "I said never to mention the upstreams (DeepInfra, our own hosted servers,...)", "Remove the USD from the
// website". This test reads the sources of the site and its public text. The built pages are checked after the build by
// test/built/no-upstreams.built.mjs (`npm run check:built`).

const root = new URL('../', import.meta.url);

async function walk(dir, out = []) {
  for (const entry of await readdir(new URL(dir, root), {withFileTypes: true})) {
    const path = `${dir}${entry.name}`;
    if (entry.isDirectory()) await walk(`${path}/`, out);
    else out.push(path);
  }
  return out;
}

const text = /\.(tsx?|mdx?|json|css|svg|mjs)$/;
const sources = [...(await walk('app/')), ...(await walk('content/')), ...(await walk('docs/'))].filter(file => text.test(file)).concat(['README.md', 'ROADMAP.md', 'CONTRIBUTING.md', 'scripts/sync-models.mjs']);

const upstream = [
  /deepinfra/i, /llama\.cpp/i, /whisper\.cpp/i, /ssegning/i,
  /\b(our|another['’]s) own (llama|whisper|servers?)/i, /nos propres serveurs (llama|whisper)/i,
  /partner['’]?s? (GPU )?cloud/i, /cloud GPU (d['’]un )?partenaire/i, /GPU cloud/i,
  /\/(en|fr)\/providers/, /\/providers['"`)\s]/,
];

test('no source or public text names who serves or hosts a model', async () => {
  for (const file of sources) {
    const source = await readFile(new URL(file, root), 'utf8');
    for (const pattern of upstream) assert.ok(!pattern.test(source), `${file} matches ${pattern}`);
  }
});

// Internal conversion code stays in app/models.ts and app/xaf.ts; nothing else may print a USD figure.
test('no page, component or content file prints USD or a dollar price', async () => {
  const rendered = sources.filter(file => /^(app|content)\//.test(file) && !/^app\/(models|xaf)\.ts$/.test(file) && !file.endsWith('.json'));
  for (const file of rendered) {
    const source = (await readFile(new URL(file, root), 'utf8')).replace(/^\s*(\/\/|\*|\/\*\*).*$/gm, '');
    assert.ok(!/\bUSD\b/.test(source), `${file} says USD`);
    assert.ok(!/US dollars?|dollars? américains?/i.test(source), `${file} says dollars`);
    // A shell sample such as awk's `$2` is code, not a price.
    if (!file.endsWith('samples.ts')) assert.ok(!/\$\s?\d/.test(source), `${file} has a dollar price`);
  }
});
