import defaults from '@/content/prices.default.json';
import {parsePrices, readPrices, type Prices} from './prices-file';

// The prices the gateway's model list does not carry: speech to text (USD per million seconds of audio) and text to speech (USD per
// million characters). They live in a JSON file read at run time, so a price changes with a ConfigMap and no rebuild. The path is
// `PRICES_FILE`. The file is checked field by field (./prices-file.ts). A missing, unreadable, too large or invalid file never fails
// a page: the site uses `content/prices.default.json`, the values the site shipped with, and logs one line. Text prices come from the
// gateway's live list (app/models.ts), not from here.

export type {Prices};

const parsedDefaults = parsePrices(defaults);
if (!('prices' in parsedDefaults)) throw new Error(`content/prices.default.json: ${parsedDefaults.error}`);
export const defaultPrices: Prices = parsedDefaults.prices;

/** The prices in force: the file at `PRICES_FILE` when it is valid, else the built-in ones. Never throws. */
export const getPrices = (): Promise<Prices> => readPrices(process.env.PRICES_FILE?.trim(), defaultPrices);
