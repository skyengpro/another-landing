import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('landing pages define both supported locales and every download target', async () => {
  const page = await readFile(new URL('../app/[locale]/page.tsx', import.meta.url), 'utf8');
  const downloads = await readFile(new URL('../app/downloads.ts', import.meta.url), 'utf8');
  assert.match(page, /locale:\s*'en'/);
  assert.match(page, /locale:\s*'fr'/);
  for (const platform of ['android', 'ios', 'windows', 'mac', 'linux']) {
    assert.match(downloads, new RegExp(`platform: '${platform}'`));
  }
});

test('unreleased packages have an explicit accessible coming-soon state', async () => {
  const picker = await readFile(new URL('../app/download-picker.tsx', import.meta.url), 'utf8');
  assert.match(picker, /aria-disabled="true"/);
  assert.match(picker, /Coming soon/);
  assert.match(picker, /Bientôt disponible/);
});

test('a platform with no release yet says coming soon, and only a failed lookup says temporarily unavailable', async () => {
  const releases = await readFile(new URL('../app/api/releases/route.ts', import.meta.url), 'utf8');
  const picker = await readFile(new URL('../app/download-picker.tsx', import.meta.url), 'utf8');
  const page = await readFile(new URL('../app/[locale]/page.tsx', import.meta.url), 'utf8');
  assert.match(releases, /status: 'error'/);
  assert.match(releases, /No platform list|no platform list/);
  assert.match(picker, /release\?\.status === 'error' \? labels\.unavailable : labels\.comingSoon/);
  assert.match(picker, /isError/);
  assert.doesNotMatch(page, /available now/);
});

test('the root route chooses a supported locale', async () => {
  const proxy = await readFile(new URL('../proxy.ts', import.meta.url), 'utf8');
  assert.match(proxy, /accept-language/);
  assert.match(proxy, /NextResponse\.redirect/);
});

test('the visual system follows Another light and dark theme tokens', async () => {
  const styles = await readFile(new URL('../app/styles.css', import.meta.url), 'utf8');
  assert.match(styles, /--page:#f4f7ef/);
  assert.match(styles, /--night:#111710/);
  assert.match(styles, /--cyan:#a9e2e5/);
  assert.match(styles, /--page:#0e130e/);
  assert.match(styles, /prefers-color-scheme:dark/);
});

test('desktop download links come from the downloads service, through its generated client, never from the bucket', async () => {
  const releases = await readFile(new URL('../app/api/releases/route.ts', import.meta.url), 'utf8');
  assert.match(releases, /AnotherDownloadsClientClient/);
  assert.match(releases, /procedures\.downloadIndex/);
  assert.match(releases, /compactKeys: true/);
  assert.match(releases, /entry\.url !== link/);
  assert.doesNotMatch(releases, /objectstorage|releases\.\$\{|assets\.|Portable|FileName|index\.json|response\.json/);
});

test('the client is generated from the service schema and never committed', async () => {
  const schema = await readFile(new URL('../schema/public.cstack', import.meta.url), 'utf8');
  assert.match(schema, /^transport rpc$/m);
  assert.match(schema, /procedure downloadIndex\(\): DownloadIndex/);
  const {execFileSync} = await import('node:child_process');
  const tracked = execFileSync('git', ['ls-files', 'generated'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
  assert.equal(tracked.trim(), '', 'generated files are not committed');
  const ignore = await readFile(new URL('../.gitignore', import.meta.url), 'utf8');
  assert.match(ignore, /^generated$/m);
});

test('no file of the site names an object storage address', async () => {
  const {readdir} = await import('node:fs/promises');
  const walk = async dir => (await Promise.all((await readdir(dir, {withFileTypes: true})).map(async entry => {
    const path = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, dir);
    return entry.isDirectory() ? walk(path) : [path];
  }))).flat();
  for (const dir of ['../app/', '../docs/', '../test/']) {
    for (const file of await walk(new URL(dir, import.meta.url))) {
      if (file.pathname.endsWith('landing.test.mjs')) continue;
      assert.doesNotMatch(await readFile(file, 'utf8'), /your-objectstorage|another-prod-velopack/, file.pathname);
    }
  }
});
