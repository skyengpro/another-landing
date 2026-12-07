import {open} from 'node:fs/promises';
import Decimal from 'decimal.js';

// The price file: its shape, its checks and its reader. No other import, so a test can load it as it is (test/prices.test.mjs).
// See ./prices.ts for what the prices are.

export type Prices = {
  asOf: string;
  /** USD per million seconds of audio, by model id. */
  audioPerMillionSeconds: Record<string, string>;
  /** USD per million characters of input text, by model id. */
  charactersPerMillion: Record<string, string>;
};

const maxBytes = 64 * 1024;
const maxEntries = 200;
const idPattern = /^[a-z0-9][a-z0-9.\-]*$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const known = new Set(['asOf', 'audioPerMillionSeconds', 'charactersPerMillion']);

/** A table of model id to a positive decimal string; null when any entry is wrong. */
function table(value: unknown): Record<string, string> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const entries = Object.entries(value);
  if (entries.length > maxEntries) return null;
  const out: Record<string, string> = {};
  for (const [id, price] of entries) {
    if (!idPattern.test(id) || id.length > 128 || typeof price !== 'string' || price.length > 24) return null;
    try {
      const parsed = new Decimal(price);
      if (!parsed.isFinite() || !parsed.gt(0)) return null;
    } catch {
      return null;
    }
    out[id] = price;
  }
  return out;
}

/** The checked prices, or null with the reason in the second field when the value breaks a rule. */
export function parsePrices(value: unknown): {prices: Prices} | {error: string} {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {error: 'not a JSON object'};
  const file = value as Record<string, unknown>;
  const extra = Object.keys(file).find(key => !known.has(key));
  if (extra !== undefined) return {error: `unknown field ${JSON.stringify(extra.slice(0, 40))}`};
  if (typeof file.asOf !== 'string' || !datePattern.test(file.asOf)) return {error: 'asOf must be a date, YYYY-MM-DD'};
  const audioPerMillionSeconds = table(file.audioPerMillionSeconds);
  if (!audioPerMillionSeconds) return {error: 'audioPerMillionSeconds must map model ids to positive decimal strings'};
  const charactersPerMillion = table(file.charactersPerMillion);
  if (!charactersPerMillion) return {error: 'charactersPerMillion must map model ids to positive decimal strings'};
  return {prices: {asOf: file.asOf, audioPerMillionSeconds, charactersPerMillion}};
}

let cached: {path: string; mtimeMs: number; size: number; prices: Prices} | undefined;
let warned = '';

function warn(path: string, reason: string) {
  // One line per distinct problem, so a bad file does not flood the log on every render. The path is the operator's own setting.
  const line = `prices: ${path}: ${reason}; using the built-in prices`;
  if (line === warned) return;
  warned = line;
  console.warn(line);
}

/** A reader of the price file at `path` (unset: the fallback). It never throws and never returns an invalid file's values. */
export async function readPrices(path: string | undefined, fallback: Prices): Promise<Prices> {
  if (!path) return fallback;
  try {
    // One handle for the check and the read, so the file cannot change between them.
    const handle = await open(path, 'r');
    try {
      const info = await handle.stat();
      if (!info.isFile() || info.size > maxBytes) {
        warn(path, 'not a regular file, or over 64 KiB');
        return fallback;
      }
      if (cached && cached.path === path && cached.mtimeMs === info.mtimeMs && cached.size === info.size) return cached.prices;
      const bytes = await handle.readFile();
      if (bytes.length > maxBytes) {
        warn(path, 'over 64 KiB');
        return fallback;
      }
      const parsed = parsePrices(JSON.parse(bytes.toString('utf8')));
      if (!('prices' in parsed)) {
        warn(path, parsed.error);
        return fallback;
      }
      cached = {path, mtimeMs: info.mtimeMs, size: info.size, prices: parsed.prices};
      warned = '';
      return parsed.prices;
    } finally {
      await handle.close();
    }
  } catch (error) {
    warn(path, error instanceof SyntaxError ? 'not valid JSON' : 'cannot be read');
    return fallback;
  }
}
