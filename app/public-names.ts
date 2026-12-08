// What the public site may print about a model: its label, its page slug and its API id. The site never says who serves a model or
// where it runs (owner, 2026-12-07: "never mention the upstreams (..., our own hosted servers,...)"). The gateway may still
// put it in a name, such as "(self-hosted)", or in an id, such as `whisper-large-v3-turbo-local`. Every page takes a model's
// label, slug and id from here and nowhere else. No imports, so a test can load this file as it is (test/public-names.test.mjs).

/** A word that says where a model runs or who serves it. */
export const hostingHint = /\b(?:self[\s_-]?hosted|hosted|local|on[\s_-]?prem(?:ise|ises)?|in[\s_-]?house)\b/i;

const hintWords = /[\s_-]*\b(?:self[\s_-]?hosted|hosted|local|on[\s_-]?prem(?:ise|ises)?|in[\s_-]?house)\b/gi;

export const hasHostingHint = (text: string): boolean => hostingHint.test(text);

/** The model's own name, without a word or a parenthesis that says where it runs. */
export function displayName(name: string): string {
  return name
    .replace(/\s*\([^)]*\)/g, part => (hasHostingHint(part) ? '' : part))
    .replace(hintWords, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** The id without the segments that say where the model runs: `whisper-large-v3-turbo-local` gives `whisper-large-v3-turbo`. */
const strippedId = (id: string): string => id.replace(hintWords, '').replace(/-{2,}/g, '-').replace(/^-|-$/g, '') || 'model';

/** How two models that share a name are told apart: the cheaper of two, or a number when prices do not settle it. */
export type Variant = null | 'lower-price' | number;

export type PublicNaming = {
  /** The id to print and to put in a code sample; null when the gateway's id says where the model runs. */
  apiId: string | null;
  /** The path segment of the model's page, `/models/<slug>`. Never carries a hosting word. */
  slug: string;
  /** The name to show, already cleaned by displayName. */
  name: string;
  variant: Variant;
};

type Input = {id: string; name: string; price: string | null};

/** The public naming of every model of a list, keyed by the gateway's id. Two models that share a name get a variant that tells
 * them apart by what differs for the buyer: the price. A model whose id carries a hosting word keeps no public id, and its page
 * slug is the id without that word, or that plus `-2`, `-3`, ... when another model already has it. */
export function publicNames(models: Input[]): Map<string, PublicNaming> {
  const result = new Map<string, PublicNaming>();
  const taken = new Set(models.filter(model => !hasHostingHint(model.id)).map(model => model.id));
  for (const model of [...models].sort((a, b) => a.id.localeCompare(b.id))) {
    const clean = !hasHostingHint(model.id);
    let slug = model.id;
    if (!clean) {
      const base = strippedId(model.id);
      slug = base;
      for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
      taken.add(slug);
    }
    const name = displayName(model.name) || slug;
    result.set(model.id, {apiId: clean ? model.id : null, slug, name, variant: null});
  }
  const groups = new Map<string, Input[]>();
  for (const model of models) {
    const key = result.get(model.id)!.name.toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), model]);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const prices = group.map(model => (model.price === null ? NaN : Number(model.price)));
    const cheapest = Math.min(...prices);
    const onlyOneCheapest = group.length === 2 && prices.every(Number.isFinite) && prices.filter(price => price === cheapest).length === 1;
    if (onlyOneCheapest) {
      result.get(group[prices.indexOf(cheapest)].id)!.variant = 'lower-price';
      continue;
    }
    // A clean id first, then by id, so the numbers stay the same from one list to the next.
    const ordered = [...group].sort((a, b) => Number(hasHostingHint(a.id)) - Number(hasHostingHint(b.id)) || a.id.localeCompare(b.id));
    ordered.slice(1).forEach((model, index) => { result.get(model.id)!.variant = index + 2; });
  }
  return result;
}

const variantWords = {
  en: {lowerPrice: 'lower price', variant: 'variant'},
  fr: {lowerPrice: 'prix réduit', variant: 'variante'},
};

/** The label of a model on every page, in the title, the metadata and the structured data. */
export function modelLabel(model: {name: string; variant: Variant}, locale: 'en' | 'fr'): string {
  const words = variantWords[locale];
  if (model.variant === null) return model.name;
  return `${model.name} · ${model.variant === 'lower-price' ? words.lowerPrice : `${words.variant} ${model.variant}`}`;
}
