import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = path => readFile(`${root}${path}`, 'utf8');
const locales = ['en', 'fr'];

async function docSlugs() {
  const source = await read('app/sections.ts');
  const list = source.match(/docSlugs\s*=\s*\[([\s\S]*?)\]/);
  assert.ok(list, 'app/sections.ts exports docSlugs');
  return [...list[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
}

test('every docs slug has an English and a French MDX page with a title and a description', async () => {
  const slugs = await docSlugs();
  assert.ok(slugs.length >= 12, 'at least the twelve documented pages');
  for (const slug of slugs) {
    for (const locale of locales) {
      const source = await read(`content/docs/${slug}.${locale}.mdx`);
      const title = source.match(/title:\s*"([^"]+)"/);
      const description = source.match(/description:\s*"([^"]+)"/);
      assert.ok(source.includes('export const meta'), `${slug}.${locale} exports meta`);
      assert.ok(title && title[1].length > 2, `${slug}.${locale} has meta.title`);
      assert.ok(description && description[1].length > 20, `${slug}.${locale} has meta.description`);
    }
  }
});

test('no docs page has a file without a slug, and the registry imports every page', async () => {
  const slugs = await docSlugs();
  const registry = await read('app/[locale]/docs/registry.ts');
  for (const slug of slugs) for (const locale of locales) assert.ok(registry.includes(`${slug}.${locale}.mdx`), `${slug}.${locale} is in the registry`);
  const files = [...(await readdir(`${root}content/docs`)), ...(await readdir(`${root}content/docs/api`)).map(name => `api/${name}`)].filter(name => name.endsWith('.mdx'));
  for (const file of files) assert.ok(slugs.includes(file.replace(/\.(en|fr)\.mdx$/, '')), `${file} has a slug in docSlugs`);
});

test('docs pages hard-code no host: base URLs come from app/site.ts', async () => {
  const slugs = await docSlugs();
  for (const slug of slugs) for (const locale of locales) {
    const source = await read(`content/docs/${slug}.${locale}.mdx`);
    assert.doesNotMatch(source, /https?:\/\/[a-z0-9.-]+\.[a-z]{2,}/i, `${slug}.${locale} names a host`);
  }
});

test('a page has the same code, field names and endpoints in both locales', async () => {
  const slugs = await docSlugs();
  const isField = name => /^[a-z_][\w.[\]]*(, [\w.]+)*( \(0: \d+\))?$/.test(name) || /^[A-Z][a-z]+(-[A-Z][A-Za-z]+)+$/.test(name);
  const names = source => [...source.matchAll(/name:\s*"([^"]+)"/g)].map(match => match[1]).filter(isField).sort();
  const samples = source => [...source.matchAll(/<Sample id="([^"]+)"/g)].map(match => match[1]);
  const statuses = source => [...source.matchAll(/status:\s*("?[\w]+"?)(?:,\s*(?:type|code):\s*"([^"]+)")?/g)].map(match => match[1]).sort();
  for (const slug of slugs) {
    const [en, fr] = await Promise.all(locales.map(locale => read(`content/docs/${slug}.${locale}.mdx`)));
    assert.deepEqual(samples(fr), samples(en), `${slug}: same samples`);
    assert.deepEqual(names(fr), names(en), `${slug}: same field names`);
    assert.deepEqual(statuses(fr), statuses(en), `${slug}: same statuses`);
  }
});

test('headings of a docs page are unique, so their anchors are', async () => {
  const slugs = await docSlugs();
  for (const slug of slugs) for (const locale of locales) {
    const source = (await read(`content/docs/${slug}.${locale}.mdx`)).replace(/```[\s\S]*?```/g, '');
    const titles = [...source.matchAll(/^## (.+)$/gm)].map(match => match[1].trim().toLowerCase());
    assert.equal(new Set(titles).size, titles.length, `${slug}.${locale} repeats an h2`);
  }
});
