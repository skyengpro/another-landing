import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('the extension page is a 404, and nothing links to it, without the store entry', async () => {
  const page = await read('app/[locale]/extension/page.tsx');
  assert.match(page, /!isLocale\(locale\) \|\| !storeUrl\) notFound\(\)/);
  assert.match(await read('app/sitemap.ts'), /\.\.\.\(storeUrl \? \[\{path: '\/extension'/);
  assert.match(await read('app/[locale]/download/page.tsx'), /\{storeUrl && <section/);
});

test('the store address, once set, is the Chrome Web Store', async () => {
  const value = /export const storeUrl: string = '([^']*)'/.exec(await read('app/extension.ts'))?.[1];
  assert.notEqual(value, undefined, 'storeUrl is unreadable');
  assert.match(value, /^$|^https:\/\/chromewebstore\.google\.com\/detail\/([a-z0-9-]+\/)?[a-p]{32}$/);
});

test('the page can go live only with the approved privacy text', async () => {
  const source = await read('app/extension.ts');
  const live = !/storeUrl: string = ''/.test(source);
  assert.ok(!live || /privacyApproved: boolean = true/.test(source), 'set privacyApproved first');
  for (const locale of ['en', 'fr']) assert.match(await read(`content/resources/privacy.${locale}.mdx`), /^<ExtensionPrivacy\/>$/m);
});

test('the English and French pages have the same sections and steps', async () => {
  const shape = async file => (await read(file)).split('\n').map(line => /^(#+|\d\.|-|\|)/.exec(line)?.[1]).filter(Boolean).join(' ');
  for (const name of ['extension/extension', 'shared/extension-privacy']) assert.equal(await shape(`content/${name}.en.mdx`), await shape(`content/${name}.fr.mdx`), name);
});
