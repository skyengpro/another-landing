import {ui} from '../i18n';
import type {Locale} from '../site';

/** The first control on every page: it jumps over the header to the `main`. */
export function Skip({locale}: {locale: Locale}) {
  return <a className="skip" href="#main">{ui[locale].skip}</a>;
}
