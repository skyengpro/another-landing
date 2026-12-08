import Decimal from 'decimal.js';
import snapshot from '@/content/models.snapshot.json';
import {getPrices, defaultPrices, type Prices} from './prices';
import {modelLabel, publicNames, type Variant} from './public-names';
import {apiOrigin, type Locale} from './site';
import {toXaf} from './xaf';

// The model list comes from the gateway's public `GET /openai/v1/models` (no credential), so the site shows what the gateway
// serves now. A page asks again at most once an hour. When the gateway does not answer, the site uses the snapshot committed in
// `content/models.snapshot.json` (`npm run models:sync` refreshes it), so a build never fails for want of the network.

// `text`: a language model. `speech`: speech to text (audio in). `voice`: text to speech (audio out).
export type Kind = 'text' | 'speech' | 'voice';

export type Model = {
  // The gateway's id: for lookups and keys only. A page prints `apiId`, links to `slug` and shows `labelOf(model, locale)`.
  id: string;
  // The id to print and to put in a code sample; null when the gateway's id says where the model runs (./public-names.ts).
  apiId: string | null;
  // The model page is `/models/<slug>`.
  slug: string;
  // The model's own name, with no word that says where it runs.
  name: string;
  // Set when another model has the same name: tells the two apart by price.
  variant: Variant;
  kind: Kind;
  contextLength: number;
  maxOutputTokens: number;
  inputModalities: string[];
  outputModalities: string[];
  reasoning: null | {mandatory: boolean; defaultEnabled: boolean; efforts: string[]; defaultEffort?: string};
  parameters: string[];
  openWeight: boolean;
  huggingFaceId: string | null;
  // USD per token, as the gateway writes it (a decimal string). Null for a speech or voice model, and for any model whose list
  // price is all zero: a model is never shown as free because the gateway counts no tokens for it.
  pricing: null | {input: string; cachedInput: string; output: string};
  // USD per million seconds of audio, for a speech model.
  audioPerMillionSeconds: string | null;
  // USD per million characters of input text, for a voice (text to speech) model.
  charactersPerMillion: string | null;
};

// The gateway's list prices a speech model and a voice model at zero, since it counts no tokens. Their charged prices are in
// ./prices.ts: a JSON file read at run time (`PRICES_FILE`), with the shipped values as the fallback. A speech or voice model with
// no entry there shows no price rather than a wrong one.

type Raw = Record<string, unknown>;

const isString = (value: unknown): value is string => typeof value === 'string';
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter(isString) : []);
const positive = (value: string | null): boolean => value !== null && new Decimal(value).gt(0);
const decimal = (value: unknown): string | null => {
  if (!isString(value)) return null;
  try {
    const parsed = new Decimal(value);
    return parsed.isFinite() && !parsed.isNegative() ? value : null;
  } catch {
    return null;
  }
};

/** One entry of the gateway's list, checked field by field. An entry without an id, a name or a known shape is dropped. */
export function normalise(raw: unknown, prices: Prices = defaultPrices): Model | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const entry = raw as Raw;
  const id = entry.id;
  if (!isString(id) || !/^[a-z0-9][a-z0-9.\-]*$/.test(id) || !isString(entry.name)) return null;
  const architecture = (entry.architecture ?? {}) as Raw;
  const inputModalities = strings(architecture.input_modalities);
  // Audio out (text to speech) is checked first: its modality `text->audio` does not start with `audio`.
  const kind: Kind = strings(architecture.output_modalities).includes('audio') ? 'voice'
    : isString(architecture.modality) && architecture.modality.startsWith('audio') ? 'speech' : 'text';
  const top = (entry.top_provider ?? {}) as Raw;
  const pricing = (entry.pricing ?? {}) as Raw;
  const input = decimal(pricing.prompt);
  const output = decimal(pricing.completion);
  const cachedInput = decimal(pricing.input_cache_read) ?? input;
  // An all-zero token price means "not priced", never "free".
  const priced = kind === 'text' && input && output && cachedInput && (positive(input) || positive(output) || positive(cachedInput));
  const reasoning = entry.reasoning && typeof entry.reasoning === 'object' ? (entry.reasoning as Raw) : null;
  const naming = publicNames([{id, name: entry.name, price: null}]).get(id)!;
  return {
    id,
    apiId: naming.apiId,
    slug: naming.slug,
    name: naming.name,
    variant: null,
    kind,
    contextLength: typeof entry.context_length === 'number' ? entry.context_length : 0,
    maxOutputTokens: typeof top.max_completion_tokens === 'number' ? top.max_completion_tokens : 0,
    inputModalities,
    outputModalities: strings(architecture.output_modalities),
    reasoning: reasoning
      ? {
          mandatory: reasoning.mandatory === true,
          defaultEnabled: reasoning.default_enabled === true,
          efforts: strings(reasoning.supported_efforts),
          defaultEffort: isString(reasoning.default_effort) ? reasoning.default_effort : undefined,
        }
      : null,
    parameters: strings(entry.supported_parameters),
    openWeight: entry.is_open_weight === true,
    huggingFaceId: isString(entry.hugging_face_id) ? entry.hugging_face_id : null,
    pricing: priced && input && output && cachedInput ? {input, cachedInput, output} : null,
    audioPerMillionSeconds: kind === 'speech' ? prices.audioPerMillionSeconds[id] ?? null : null,
    charactersPerMillion: kind === 'voice' ? prices.charactersPerMillion[id] ?? null : null,
  };
}

const priceOf = (model: Model): string | null => model.pricing?.output ?? model.audioPerMillionSeconds ?? model.charactersPerMillion ?? null;

const kindOrder: Record<Kind, number> = {text: 0, speech: 1, voice: 2};

/** Text models first, cheapest output first; then speech to text, cheapest first; then voices, cheapest first. */
function order(a: Model, b: Model): number {
  if (a.kind !== b.kind) return kindOrder[a.kind] - kindOrder[b.kind];
  const price = (model: Model) => new Decimal(priceOf(model) ?? '1e9');
  return price(a).comparedTo(price(b)) || a.name.localeCompare(b.name);
}

export function fromList(list: unknown, prices: Prices = defaultPrices): Model[] {
  const models = (Array.isArray(list) ? list : []).map(raw => normalise(raw, prices)).filter((model): model is Model => model !== null);
  // Names, slugs and printed ids are settled over the whole list, so two models that share a name stay apart.
  const names = publicNames(models.map(model => ({id: model.id, name: model.name, price: priceOf(model)})));
  return models.map(model => ({...model, ...names.get(model.id)!})).sort(order);
}

/** The label of a model wherever a page shows it. */
export const labelOf = (model: Model, locale: Locale): string => modelLabel(model, locale);

export const revalidateSeconds = 3600;

export async function getModels(): Promise<Model[]> {
  const prices = await getPrices();
  const snapshotModels = fromList(snapshot.data, prices);
  try {
    const response = await fetch(`${apiOrigin}/openai/v1/models`, {next: {revalidate: revalidateSeconds}, signal: AbortSignal.timeout(5000)});
    if (!response.ok) return snapshotModels;
    const models = fromList(((await response.json()) as {data?: unknown}).data, prices);
    return models.length > 0 ? models : snapshotModels;
  } catch {
    return snapshotModels;
  }
}

/** The model whose page is `/models/<slug>`. */
export async function getModel(slug: string): Promise<Model | undefined> {
  return (await getModels()).find(model => model.slug === slug);
}

// ---- Formatting -------------------------------------------------------------------------------------------------------
// Every price on the site is XAF (the rate and the rounding are in ./xaf.ts). The gateway's list is in another currency, so
// these functions convert and return a ready string; no figure in the source currency reaches a page.

const intl: Record<Locale, string> = {en: 'en-US', fr: 'fr-FR'};

function number(locale: Locale, value: Decimal, min: number, max: number): string {
  return new Intl.NumberFormat(intl[locale], {minimumFractionDigits: min, maximumFractionDigits: max}).format(value.toNumber());
}

/** The XAF figure, two decimals: "255.82" in English, "255,82" in French. */
export const xafFigure = (locale: Locale, usd: Decimal.Value): string => number(locale, toXaf(usd), 2, 2);

export const xafLabel = (locale: Locale, usd: Decimal.Value): string => `${xafFigure(locale, usd)} XAF`;

const million = (perToken: Decimal.Value): Decimal => new Decimal(perToken).times(1_000_000);
const hour = (perMillionSeconds: Decimal.Value): Decimal => new Decimal(perMillionSeconds).times(3600).dividedBy(1_000_000);

/** XAF per million tokens, from the gateway's per-token price. */
export const perMillionPrice = (locale: Locale, perToken: Decimal.Value): string => xafFigure(locale, million(perToken));
/** XAF per hour of audio, from the gateway's price per million seconds. */
export const perHourPrice = (locale: Locale, perMillionSeconds: Decimal.Value): string => xafFigure(locale, hour(perMillionSeconds));
/** XAF per million characters, from the gateway's price per million characters. */
export const perMillionCharsPrice = (locale: Locale, perMillion: Decimal.Value): string => xafFigure(locale, perMillion);
/** Cache writes cost 1.25 x the input price (owner decision; the gateway's price book). */
export const cacheWriteUsd = (inputPerToken: Decimal.Value): Decimal => new Decimal(inputPerToken).times('1.25');

export const perMillionUsd = (perToken: Decimal.Value): Decimal => million(perToken);
export const perHourUsd = (perMillionSeconds: Decimal.Value): Decimal => hour(perMillionSeconds);

export function tokens(locale: Locale, count: number): string {
  if (count >= 1_000_000 && count % 1_000_000 === 0) return `${count / 1_000_000}M`;
  if (count >= 1000) return `${new Intl.NumberFormat(intl[locale], {maximumFractionDigits: 0}).format(count / 1000)}k`;
  return String(count);
}

/** The lowest output price (USD per token) among the text models, for the summary lines. */
export function cheapestOutput(models: Model[]): string | undefined {
  return models.filter(m => m.pricing).map(m => m.pricing!.output).sort((a, b) => new Decimal(a).comparedTo(new Decimal(b)))[0];
}

/** The datasheet's worked example: 1M fresh input tokens and 100k output tokens, in USD, from the model's own live prices. */
export function workedExample(pricing: {input: string; output: string}): Decimal {
  return new Decimal(pricing.input).times(1_000_000).plus(new Decimal(pricing.output).times(100_000));
}

/** The text models' lowest price in each column, for the 4px mark; a column with one priced model marks nothing. */
export function lowest(models: Model[]): {input?: Decimal; cachedInput?: Decimal; output?: Decimal} {
  const priced = models.filter(model => model.pricing);
  if (priced.length < 2) return {};
  const min = (pick: (p: NonNullable<Model['pricing']>) => string) => Decimal.min(...priced.map(model => new Decimal(pick(model.pricing!))));
  return {input: min(p => p.input), cachedInput: min(p => p.cachedInput), output: min(p => p.output)};
}
