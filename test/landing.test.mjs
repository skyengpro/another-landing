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

test('a platform with no release yet, or a failed lookup of the index, says coming soon', async () => {
  const releases = await readFile(new URL('../app/api/releases/route.ts', import.meta.url), 'utf8');
  const picker = await readFile(new URL('../app/download-picker.tsx', import.meta.url), 'utf8');
  const page = await readFile(new URL('../app/[locale]/page.tsx', import.meta.url), 'utf8');
  assert.match(releases, /platforms\.map\(unavailable\)/, 'a failed lookup shows coming soon for every platform');
  assert.doesNotMatch(releases, /failed\(platform\)/);
  assert.match(releases, /No platform list|no platform list/);
  assert.match(picker, /release\?\.status === 'error' \? labels\.unavailable : labels\.comingSoon/);
  assert.match(picker, /isError/);
  assert.doesNotMatch(page, /available now/);
});

test('the releases route never answers 500: a lookup or a client that fails shows coming soon', async () => {
  const releases = await readFile(new URL('../app/api/releases/route.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(releases, /^import .*generated\/downloads/m, 'the client loads inside the guarded call, not at module load');
  assert.match(releases, /await import\('\.\.\/\.\.\/\.\.\/generated\/downloads\/src\/index'\)/);
  const get = releases.slice(releases.indexOf('export async function GET'));
  assert.match(get, /try \{[\s\S]*await index\(base\)[\s\S]*releaseFor[\s\S]*\} catch/, 'index lookup and the mapping of its answer are both inside the try');
  assert.match(get, /console\.error\('downloads index failed'/);
});

test('/<locale>/download/<platform> forwards to the downloads service short link, for a known platform only', async () => {
  const route = await readFile(new URL('../app/[locale]/download/[platform]/route.ts', import.meta.url), 'utf8');
  assert.match(route, /\['linux', 'mac', 'windows'\]/);
  assert.match(route, /platforms\.includes\(platform\)/);
  assert.match(route, /status: 404/);
  assert.match(route, /NextResponse\.redirect\(`\$\{origin\(\)\}\/download\/\$\{platform\}`, 307\)/);
  const origin = await readFile(new URL('../app/downloads-origin.ts', import.meta.url), 'utf8');
  assert.match(origin, /protocol === 'https:'/);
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

// ---- The multi-page site ----------------------------------------------------------------------------------------------

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const walkFiles = async (dir, ext) => {
  const {readdir} = await import('node:fs/promises');
  const out = [];
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const path = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, dir);
    if (entry.isDirectory()) out.push(...await walkFiles(path, ext));
    else if (!ext || ext.some(e => entry.name.endsWith(e))) out.push(path);
  }
  return out;
};
const {existsSync} = await import('node:fs');
const mdxFiles = await walkFiles(new URL('../content/', import.meta.url), ['.mdx']);

test('every page exists for both locales: gateway, models, a model, integrations, an integration', () => {
  for (const route of ['pricing/page.tsx', 'download/page.tsx', 'gateway/page.tsx', 'models/page.tsx', 'models/[model]/page.tsx', 'integrations/page.tsx', 'integrations/[slug]/page.tsx']) {
    assert.ok(existsSync(new URL(`../app/[locale]/${route}`, import.meta.url)), route);
  }
  for (const name of ['gateway/gateway', 'integrations/opencode', 'integrations/mcp']) {
    for (const locale of ['en', 'fr']) assert.ok(existsSync(new URL(`../content/${name}.${locale}.mdx`, import.meta.url)), `${name}.${locale}.mdx`);
  }
});

test('the web app button is in the header and is the primary button of the home hero', async () => {
  const ui = await read('app/components/ui.tsx');
  const header = await read('app/components/site-header.tsx');
  const home = await read('app/[locale]/page.tsx');
  assert.match(ui, /data-cta="web-app"/);
  assert.match(header, /<OpenAppButton/);
  const hero = home.slice(home.indexOf('<section'), home.indexOf('</section>'));
  assert.match(hero, /<OpenAppButton locale=\{locale\}\/>/);
  assert.ok(hero.indexOf('<OpenAppButton') < hero.indexOf('secondaryButton'), 'the web app button comes before the secondary button');
});

test('the sitemap and robots exist, and robots points at the sitemap', async () => {
  const sitemap = await read('app/sitemap.ts');
  const robots = await read('app/robots.ts');
  for (const path of ["'/gateway'", "'/models'", "'/pricing'", "'/download'", "'/integrations'", '/integrations/opencode', '/integrations/mcp']) assert.ok(sitemap.includes(path), path);
  assert.match(robots, /sitemap: `\$\{siteUrl\}\/sitemap\.xml`/);
});

test('every MDX file exports meta with a title, a description of at most 160 characters, an eyebrow and a lead', async () => {
  assert.ok(mdxFiles.length >= 8);
  for (const file of mdxFiles) {
    const source = await read(file.pathname.replace(/^.*\/content\//, 'content/'));
    if (file.pathname.includes('/shared/')) continue;
    assert.match(source, /export const meta = \{/, file.pathname);
    const field = name => source.match(new RegExp(`^\\s*${name}: "((?:[^"\\\\]|\\\\.)*)",?$`, 'm'))?.[1];
    for (const name of ['title', 'description', 'eyebrow', 'lead']) assert.ok(field(name), `${file.pathname} has no ${name}`);
    assert.ok(field('description').length <= 160, `${file.pathname}: description has ${field('description').length} characters`);
  }
});

test('the hosts in MDX code are the defaults of app/site.ts', async () => {
  const site = await read('app/site.ts');
  const defaults = new Set([...site.matchAll(/origin\('[A-Z_]+', '(https:\/\/[^']+)'\)/g)].map(match => new URL(match[1]).host));
  const allowed = new Set([...defaults, 'opencode.ai', 'mcp.example.com']);
  for (const file of mdxFiles) {
    const source = await read(file.pathname.replace(/^.*\/content\//, 'content/'));
    for (const match of source.matchAll(/https?:\/\/([a-z0-9.-]+)/g)) assert.ok(allowed.has(match[1]), `${file.pathname} names ${match[1]}`);
    for (const match of source.matchAll(/https:\/\/([a-z0-9-]+\.another\.camer\.digital)/g)) assert.ok(defaults.has(match[1]), `${file.pathname}: ${match[1]} is not a default of app/site.ts`);
  }
});

test('no file names the private GitOps repository or an internal host', async () => {
  const files = [...await walkFiles(new URL('../app/', import.meta.url)), ...mdxFiles, new URL('../content/models.snapshot.json', import.meta.url)];
  for (const file of files) {
    if (!/\.(tsx?|mdx|css|json|svg)$/.test(file.pathname)) continue;
    const source = await readFile(file, 'utf8');
    assert.doesNotMatch(source, /another-gitops/i, file.pathname);
    assert.doesNotMatch(source, /ssegning|home-os/i, `${file.pathname} names an internal host or provider id`);
    assert.doesNotMatch(source, /partner GPU cloud|Un cloud GPU partenaire/i, file.pathname);
  }
});

// The owner decided on 2026-12-07 ("We're selling in XAF, in CEMAC first"): this replaces the old guardrail that kept XAF out of
// the site. XAF = USD x 655.957 (owner, 2026-12-03, the EUR peg), rounded half to even to two decimals.
test('XAF figures equal USD x 655.957, half to even, for every model of the snapshot', async () => {
  const {default: Decimal} = await import('decimal.js');
  const {toXaf, xafPerUsd, xafDecimals} = await import('../app/xaf.ts');
  assert.equal(xafPerUsd, '655.957');
  assert.equal(xafDecimals, 2);
  const expected = usd => new Decimal(usd).times('655.957').toDecimalPlaces(2, Decimal.ROUND_HALF_EVEN);
  // The gateway's own example: deepseek-v4.1-flash input is 0.39 USD per 1M tokens, 255.823230 XAF in the price book.
  assert.equal(toXaf('0.39').toFixed(2), '255.82');
  assert.equal(toXaf('2.5').times(1).toFixed(2), '1639.89', '1639.8925 rounds down to 1639.89');
  // A tie goes to the even digit: 0.005 XAF-cents case, built from a USD value whose product ends in exactly 5 at the third decimal.
  assert.equal(new Decimal('1.355').toDecimalPlaces(2, Decimal.ROUND_HALF_EVEN).toFixed(2), '1.36');
  assert.equal(new Decimal('1.365').toDecimalPlaces(2, Decimal.ROUND_HALF_EVEN).toFixed(2), '1.36');
  const snapshot = JSON.parse(await read('content/models.snapshot.json'));
  for (const model of snapshot.data) {
    for (const key of ['prompt', 'completion', 'input_cache_read']) {
      const perMillion = new Decimal(model.pricing[key]).times(1_000_000);
      assert.equal(toXaf(perMillion).toFixed(2), expected(perMillion).toFixed(2), `${model.id} ${key}`);
    }
  }
  const models = await read('app/models.ts');
  assert.doesNotMatch(models, /655/, 'only app/xaf.ts holds the rate');
});

// Owner, 2026-12-07: "Remove the USD from the website". Prices are XAF only; no page file renders a second currency.
test('prices are XAF only: no page file renders a USD figure, and the OpenCode config has no cost', async () => {
  for (const file of ['app/components/model-table.tsx', 'app/[locale]/pricing/page.tsx', 'app/[locale]/models/[model]/page.tsx', 'app/[locale]/page.tsx']) {
    const source = await read(file);
    assert.doesNotMatch(source, /price\.usd|usdLabel|usdFigure|className="mono usd"|className="alt mono"/, `${file} renders a USD figure`);
  }
  const model = await read('app/[locale]/models/[model]/page.tsx');
  assert.match(model, /priceCurrency: 'XAF'/);
  const pricing = await read('app/[locale]/pricing/page.tsx');
  assert.match(pricing, /priceCurrency: 'XAF'/);
  assert.doesNotMatch(pricing, /priceCurrency: 'USD'/);
  assert.match(await read('app/[locale]/page.tsx'), /XAF/);
  const code = await read('app/components/code.tsx');
  assert.doesNotMatch(code, /cost:|cost_|Decimal/, 'the OpenCode config has no cost field');
});

// Owner, 2026-12-07: "I said never to mention the upstreams (DeepInfra, our own hosted servers,...)". A model note says what the
// model is good for, never who serves it; there is no provider field and no providers page.
test('a model note names no provider, and the providers page and its data are gone', async () => {
  const notes = await read('app/model-notes.ts');
  assert.doesNotMatch(notes, /provider|hosting|hosted|own server/i);
  const snapshot = JSON.parse(await read('content/models.snapshot.json'));
  for (const model of snapshot.data) assert.ok(notes.includes(`'${model.id}'`), `${model.id} has a note`);
  assert.ok(!existsSync(new URL('../app/providers.ts', import.meta.url)), 'app/providers.ts is deleted');
  assert.ok(!existsSync(new URL('../app/[locale]/providers/', import.meta.url)), 'the providers page is deleted');
  const config = await read('next.config.ts');
  assert.match(config, /source: '\/:locale\(en\|fr\)\/providers', destination: '\/:locale\/models', permanent: true/);
});

test('the download links live on /download, and no link points at an anchor of the home', async () => {
  for (const file of await walkFiles(new URL('../app/', import.meta.url), ['.tsx', '.ts'])) assert.doesNotMatch(await readFile(file, 'utf8'), /#downloads/, file.pathname);
  assert.match(await read('app/[locale]/download/page.tsx'), /<DownloadPicker/);
  assert.doesNotMatch(await read('app/[locale]/page.tsx'), /DownloadPicker/);
  assert.match(await read('app/components/site-header.tsx'), /href: '\/download'/);
});

test('the header and the footer link every section, from the shared list of sections', async () => {
  const header = await read('app/components/site-header.tsx');
  // The owner's order of 2026-12-07: the header leads with Products, then what still fits at 1100px. The gateway, the models and the
  // integrations are in the footer, and the header keeps them lit through `owns`.
  for (const href of ["'/products'", "'/solutions'", "'/docs'", "'/pricing'", "'/download'"]) assert.ok(header.includes(`href: ${href}`), href);
  for (const path of ["'/gateway'", "'/integrations'", "'/models'"]) assert.ok(header.includes(path), `${path} stays lit in the header`);
  const footer = await read('app/components/site-footer.tsx');
  assert.match(footer, /resourceSlugs/);
  for (const path of ['/pricing', '/docs', '/download', '/models', '/integrations', '/products', '/solutions']) assert.ok(footer.includes(path), path);
  const sitemap = await read('app/sitemap.ts');
  assert.match(sitemap, /docSlugs\.map/);
  assert.match(sitemap, /resourceSlugs\.map/);
  for (const path of ["'/pricing'", "'/download'", "'/docs'", "'/resources'"]) assert.ok(sitemap.includes(path), path);
});

test('the site has no raster image and no picture of the product', async () => {
  for (const file of await walkFiles(new URL('../app/', import.meta.url), ['.tsx', '.ts', '.css'])) {
    assert.doesNotMatch(await readFile(file, 'utf8'), /<img\b|next\/image|\.(png|jpe?g|webp|gif)\b|<Image\b/i, file.pathname);
  }
});

test('a zero price is never shown as free: the model list treats an all-zero token price as unpriced', async () => {
  const models = await read('app/models.ts');
  assert.match(models, /const positive = .*\.gt\(0\)/);
  assert.match(models, /priced = kind === 'text' && .*positive\(input\) \|\| positive\(output\) \|\| positive\(cachedInput\)/);
  assert.match(models, /pricing: priced && /);
});

test('text to speech is its own kind, found from the output modalities and checked before speech to text', async () => {
  const models = await read('app/models.ts');
  assert.match(models, /export type Kind = 'text' \| 'speech' \| 'voice'/);
  assert.ok(models.indexOf("output_modalities).includes('audio')") < models.indexOf("startsWith('audio')"));
  const table = await read('app/components/model-table.tsx');
  assert.match(table, /kind === 'voice'/);
  assert.match(table, /voiceModels/);
  const i18n = await read('app/i18n.ts');
  assert.match(i18n, /voiceModels: 'Text to speech'/);
  assert.match(i18n, /voiceModels: 'Synthèse vocale'/);
});

test('every model of the snapshot has a positive price, an audio price entry, or is explicitly unpriced (voice, or all zero)', async () => {
  const snapshot = JSON.parse(await read('content/models.snapshot.json'));
  const models = await read('app/models.ts');
  const audioPrices = JSON.parse(await read('content/prices.default.json')).audioPerMillionSeconds;
  const notes = await read('app/model-notes.ts');
  for (const model of snapshot.data) {
    const voice = model.architecture.output_modalities.includes('audio');
    const speech = !voice && model.architecture.modality.startsWith('audio');
    const positive = ['prompt', 'completion', 'input_cache_read'].some(key => Number(model.pricing?.[key]) > 0);
    if (voice) assert.ok(!(model.id in audioPrices), `${model.id} is a voice with no price book entry`);
    else if (speech) assert.ok(Number(audioPrices[model.id]) > 0, `${model.id} has no audio price`);
    else assert.ok(positive, `${model.id} is a text model with an all-zero price: it must show as unpriced`);
    assert.ok(notes.includes(`'${model.id}'`), `${model.id} has no note`);
  }
  assert.deepEqual(snapshot.data.filter(m => m.architecture.output_modalities.includes('audio')).map(m => m.id).sort(), ['chatterbox-multilingual', 'kokoro-82m', 'qwen3-tts']);
});

// Changed on the owner's decision of 2026-12-07 ("Yes, TTS and STT are both live"): the old test asserted that a voice page had no curl.
test('a voice model page shows the speech curl, and the OpenCode config lists text models only', async () => {
  const page = await read('app/[locale]/models/[model]/page.tsx');
  // The sample uses the printed id (app/public-names.ts): a model whose gateway id says where it runs has none, and no sample.
  assert.match(page, /voice \? speechCurl\(model\.apiId\)/);
  assert.match(await read('app/components/code.tsx'), /models\.filter\(m => m\.kind === 'text' && m\.apiId\)/);
});

test('the model sync script writes a fixed path, only from an https origin, under a size cap, and only fields rebuilt from an allowlist', async () => {
  const script = await read('scripts/sync-models.mjs');
  assert.match(script, /new URL\('\.\.\/content\/models\.snapshot\.json', import\.meta\.url\)/, 'the output path is fixed');
  assert.equal(script.match(/writeFile\(/g)?.length, 1, 'one write, to the fixed target');
  assert.match(script, /writeFile\(target,/);
  assert.match(script, /url\.protocol === 'https:'/, 'the source must be an https origin');
  assert.match(script, /maxBytes = 1024 \* 1024/, 'the response is capped at 1 MiB');
  assert.ok(script.indexOf('readCapped(response)') < script.indexOf('JSON.parse('), 'the size is checked before parsing');
  assert.match(script, /maxEntries = 200/);
  assert.ok(script.includes(String.raw`/^[a-z0-9][a-z0-9.\-]*$/`), 'the id pattern');
  assert.ok(script.includes(String.raw`/^[\w.-]+\/[\w.-]+$/`), 'the Hugging Face id pattern');
  assert.ok(script.includes(String.raw`/^\d+(\.\d+)?$/`), 'the price pattern');
  assert.match(script, /no entry passed validation/, 'it refuses when no entry is valid');
  assert.doesNotMatch(script, /\bdata\s*[,}]\s*,?\s*null,\s*2/, 'the raw data array is never written');
  assert.match(script, /data: models/, 'only the rebuilt entries are written');
  const snapshot = JSON.parse(await read('content/models.snapshot.json'));
  const allowed = ['architecture', 'context_length', 'hugging_face_id', 'id', 'is_open_weight', 'name', 'pricing', 'reasoning', 'supported_parameters', 'top_provider'];
  for (const model of snapshot.data) assert.deepEqual(Object.keys(model).sort(), allowed, `${model.id} holds only allowlisted fields`);
});

// ---- The Swiss spec ---------------------------------------------------------------------------------------------------

test('the button is segmented: a label cell, a rule and a 48px cell, with every state in CSS', async () => {
  const ui = await read('app/components/ui.tsx');
  const css = await read('app/styles.css');
  assert.match(ui, /className="btn-label"/);
  assert.match(ui, /className="btn-cell" aria-hidden="true"/);
  assert.match(ui, /aria-busy=\{loading \|\| undefined\}/);
  assert.match(ui, /aria-disabled/);
  assert.match(css, /\.btn \{ --h:48px; --cell:48px;/);
  assert.match(css, /\.btn\.sm \{ --h:40px; --cell:40px;/);
  for (const state of [':hover', ':active', ':focus-visible', '[disabled]', '[aria-busy="true"]']) assert.ok(css.includes(state), state);
  assert.doesNotMatch(css, /\.kbd|aria-keyshortcuts/, 'no keyboard-hint chip');
  for (const file of ['app/components/ui.tsx', 'app/components/site-header.tsx', 'app/[locale]/page.tsx']) assert.doesNotMatch(await read(file), /aria-keyshortcuts|accessKey|addEventListener\(.keydown/, file);
});

test('fonts are self-hosted: next/font/local, woff2 in the repository, no font host', async () => {
  const fonts = await read('app/fonts.ts');
  assert.match(fonts, /from 'next\/font\/local'/);
  for (const file of ['inter-tight-latin-wght-normal', 'ibm-plex-mono-latin-400-normal', 'ibm-plex-mono-latin-500-normal']) assert.ok(existsSync(new URL(`../app/fonts/${file}.woff2`, import.meta.url)), file);
  for (const file of await walkFiles(new URL('../app/', import.meta.url), ['.tsx', '.ts', '.css'])) assert.doesNotMatch(await readFile(file, 'utf8'), /fonts\.googleapis\.com|fonts\.gstatic\.com|@import url\(/, file.pathname);
});

test('the tokens are in the Tailwind theme and the stylesheet, with no radius and no shadow', async () => {
  const css = await read('app/styles.css');
  const theme = css.match(/@theme \{([\s\S]*?)\n\}/)?.[1] ?? '';
  assert.ok(theme, 'the stylesheet has an @theme block');
  for (const role of ['page', 'panel', 'ink', 'muted', 'hair', 'block', 'cyan', 'mark']) assert.ok(theme.includes(`--color-${role}: var(--`), role);
  for (const radius of ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl']) assert.match(theme, new RegExp(`--radius-${radius}: 0;`), radius);
  assert.match(theme, /--font-sans: var\(--font-inter-tight\)/);
  assert.match(css, /--block:#345f36/);
  assert.match(css, /--block:#3f7542/);
  assert.match(css, /\* \{ border-radius: 0; \}/);
  assert.doesNotMatch(css, /box-shadow: *0|linear-gradient\(|backdrop-filter|filter: *blur/);
});

test('no inline style outside the social image, and one h1 per page file', async () => {
  for (const file of await walkFiles(new URL('../app/', import.meta.url), ['.tsx'])) {
    if (file.pathname.endsWith('opengraph-image.tsx')) continue;
    assert.doesNotMatch(await readFile(file, 'utf8'), /\sstyle=\{?["{]/, file.pathname);
  }
  const pages = ['app/[locale]/page.tsx', 'app/[locale]/models/[model]/page.tsx', 'app/[locale]/not-found.tsx'];
  for (const page of ['pricing', 'download']) assert.match(await read(`app/[locale]/${page}/page.tsx`), /<PageIntro/, page);
  for (const page of pages) assert.equal((await read(page)).match(/<h1[ >]/g)?.length, 1, page);
  assert.match(await read('app/components/ui.tsx'), /<h1>\{title\}<\/h1>/);
});

test('the lowest price of a column is marked, and the worked example is computed from the live prices', async () => {
  const models = await read('app/models.ts');
  assert.match(models, /export function workedExample/);
  assert.match(models, /times\(1_000_000\)\.plus\(.*times\(100_000\)\)/);
  const page = await read('app/[locale]/models/[model]/page.tsx');
  assert.match(page, /workedExample\(model\.pricing\)/);
  assert.doesNotMatch(page, /0\.507/);
  assert.match(await read('app/components/model-table.tsx'), /val-wrap\$\{min \? ' min' : ''\}/);
});

// ---- Products, solutions and docs ---------------------------------------------------------------------------------------

test('the products, solutions and docs pages exist and are in the sitemap', async () => {
  for (const route of ['products/page.tsx', 'products/[slug]/page.tsx', 'solutions/page.tsx', 'docs/page.tsx']) assert.ok(existsSync(new URL(`../app/[locale]/${route}`, import.meta.url)), route);
  const sitemap = await read('app/sitemap.ts');
  for (const path of ["'/products'", "'/solutions'", "'/docs'", '/products/${slug}', "'/gateway'"]) assert.ok(sitemap.includes(path), path);
});

test('the header leads with Products, Docs, Pricing and Download, and the gateway keeps its address', async () => {
  const header = await read('app/components/site-header.tsx');
  const order = ["'/products'", "'/solutions'", "'/docs'", "'/pricing'", "'/download'"].map(path => header.indexOf(`href: ${path}`));
  assert.ok(order.every(index => index > 0) && order.every((index, i) => i === 0 || index > order[i - 1]), 'Products, Solutions, Docs, Pricing, Download in that order');
  const products = await read('app/products.ts');
  assert.match(products, /path: '\/gateway'/);
});

test('every planned item is shown with a label in both languages, and the planned items name no date', async () => {
  const products = await read('app/products.ts');
  assert.match(products, /planned: 'Planned'/);
  assert.match(products, /planned: 'Prévu'/);
  assert.match(await read('app/components/rows.tsx'), /statusLabels\[locale\]\[status\]/);
  for (const match of products.matchAll(/\{title: '[^']*', body: '([^']*)', status: 'planned'\}/g)) assert.doesNotMatch(match[1], /\b20\d\d\b|\b(Q[1-4]|January|February|March|April|May|June|July|August|September|October|November|December|janvier|février|mars|avril|juin|juillet|août|septembre|octobre|novembre|décembre)\b/, match[1]);
});

test('the product, solution and docs pages hold no raster image and no inline style, and use only the shared parts', async () => {
  for (const file of ['app/products.ts', 'app/solutions.ts', 'app/components/rows.tsx', 'app/components/topic.tsx', 'app/components/product-cards.tsx', 'app/[locale]/products/page.tsx', 'app/[locale]/products/[slug]/page.tsx', 'app/[locale]/solutions/page.tsx', 'app/[locale]/solutions/[slug]/page.tsx']) {
    const source = await read(file);
    assert.doesNotMatch(source, /\.(png|jpe?g|gif|webp|avif)\b|<img\b|next\/image/i, file);
    assert.doesNotMatch(source, /\sstyle=/, file);
  }
});

test('every product and every solution has its own long page, in both languages, with sections and further reading', async () => {
  const products = await read('app/products.ts');
  const solutions = await read('app/solutions.ts');
  assert.match(products, /productSlugs = \['another-app', 'cloud-agents', 'on-prem-models'\]/);
  assert.match(solutions, /solutionSlugs = \['networking-and-bandwidth', 'http3-and-quic', 'ai-security', 'adapting-to-your-needs'\]/);
  for (const source of [products, solutions]) assert.ok((source.match(/reading: \[/g) ?? []).length >= 6, 'each page lists its further reading');
  const sitemap = await read('app/sitemap.ts');
  for (const part of ['solutionSlugs.map', 'docSlugs.map', 'productSlugs.map']) assert.ok(sitemap.includes(part), part);
  const footer = await read('app/components/site-footer.tsx');
  for (const part of ['productIds.map', 'solutionSlugs.map', 'resourceSlugs.map']) assert.ok(footer.includes(part), `footer: ${part}`);
});

test('the solutions pages quote no benchmark figure: no repository backs one', async () => {
  const solutions = await read('app/solutions.ts');
  // Owner, 2026-12-07: "Avoid inventions on the landing website". A figure comes back only with a source in a repository.
  assert.deepEqual(solutions.match(/\d+ ?%/g), null, 'no percentage is claimed');
  for (const part of ['10,064', '165,289', '10 064', '165 289', 'flushes at least every 50 ms']) assert.ok(!solutions.includes(part), part);
  assert.ok(solutions.includes('We have no field figures'), 'the page says what it has not measured');
});
