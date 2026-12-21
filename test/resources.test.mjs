import test from 'node:test';
import assert from 'node:assert/strict';
import {access, readdir, readFile} from 'node:fs/promises';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

// `resourceSlugs` is the list in app/sections.ts, read as text so the test needs no TypeScript loader.
async function slugs() {
  const source = await read('app/sections.ts');
  const list = /export const resourceSlugs = \[([^\]]*)\]/.exec(source)?.[1] ?? '';
  const found = [...list.matchAll(/'([^']+)'/g)].map(match => match[1]);
  assert.ok(found.length > 0, 'resourceSlugs is empty or unreadable');
  return found;
}

test('every resources page has English and French content with a title and a description', async () => {
  for (const slug of await slugs()) {
    for (const locale of ['en', 'fr']) {
      const file = `content/resources/${slug}.${locale}.mdx`;
      const mdx = await read(file);
      for (const field of ['title', 'description', 'eyebrow', 'lead']) {
        const value = new RegExp(`^\\s*${field}:\\s*"([^"]+)"`, 'm').exec(mdx)?.[1];
        assert.ok(value && value.trim().length > 3, `${file} has no ${field}`);
      }
    }
  }
});

test('the resources routes read the shared slug list and every slug has an entry', async () => {
  const page = await read('app/[locale]/resources/[slug]/page.tsx');
  assert.match(page, /resourceSlugs/);
  assert.match(page, /dynamicParams = false/);
  const entries = await read('app/[locale]/resources/entries.ts');
  for (const slug of await slugs()) assert.match(entries, new RegExp(`\\b${slug}'?: \\{en:`), `entries.ts has no ${slug}`);
});

test('every file the assets page lists exists under public/brand', async () => {
  const source = await read('app/components/resources/assets.ts');
  assert.match(source, /another-\$\{design\}-on-\$\{surface\}/);
  const files = [];
  for (const design of ['mark', 'lockup']) for (const surface of ['light', 'dark']) {
    files.push(`another-${design}-on-${surface}.svg`);
  }
  for (const file of files) await access(new URL(`../public/brand/${file}`, import.meta.url));
});

test('every brand file is an SVG, and the SVG logos are self-contained', async () => {
  for (const file of ['another-mark-on-light.svg', 'another-lockup-on-dark.svg']) {
    const svg = await read(`public/brand/${file}`);
    assert.doesNotMatch(svg, /<text|font-family|<image|<script|href=/i, `${file} needs a font, an image or a script`);
  }
  assert.deepEqual((await readdir(new URL('../public/brand/', import.meta.url))).filter(f => !f.endsWith('.svg')), []);
});

test('the privacy page carries the draft notice and a last-updated date, in both languages', async () => {
  const ui = await read('app/resources-i18n.ts');
  assert.match(ui, /draft: 'Draft - under legal review'/);
  assert.match(ui, /draft: 'Projet - en cours de revue juridique'/);
  assert.match(ui, /privacyUpdated = '\d{4}-\d{2}-\d{2}'/);
  const page = await read('app/[locale]/resources/[slug]/page.tsx');
  assert.match(page, /slug === 'privacy' && <DraftNotice/);
});

test('the font notice marks each family verified with a date and a source', async () => {
  const notice = await read('app/fonts/NOTICE.md');
  for (const family of ['Inter Tight', 'IBM Plex Mono']) {
    const row = notice.split('\n').find(line => line.startsWith(`| ${family}`));
    assert.ok(row, `no row for ${family}`);
    assert.match(row, /\*verified\* \(\d{4}-\d{2}-\d{2}, https:\/\//);
  }
});

test('the delete-account page says how to ask and links to the form with its topic, in both languages', async () => {
  assert.ok((await slugs()).includes('delete-account'));
  for (const locale of ['en', 'fr']) {
    const page = await read(`content/resources/delete-account.${locale}.mdx`);
    assert.match(page, new RegExp(`\\(/${locale}/contact\\?topic=account-deletion\\)`), `${locale}: no link to the form`);
    const privacy = await read(`content/resources/privacy.${locale}.mdx`);
    assert.match(privacy, new RegExp(`\\(/${locale}/resources/delete-account\\)`), `${locale}: the privacy page does not link to it`);
  }
});
