import type {Metadata} from 'next';

export const locales = ['en', 'fr'] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

// An https origin from the environment, or the default. Read at build time: the pages are pre-rendered.
function origin(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  if (!value) return fallback;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.origin === value.replace(/\/$/, '') ? url.origin : fallback;
  } catch {
    return fallback;
  }
}

// The landing is served on the bare domain; the web app, the API and the sign-in each have their own host.
export const siteUrl = origin('SITE_ORIGIN', 'https://another.camer.digital');
export const webAppUrl = origin('WEB_APP_ORIGIN', 'https://app.another.camer.digital');
export const apiOrigin = origin('API_ORIGIN', 'https://api.another.camer.digital');
export const idpOrigin = origin('IDP_ORIGIN', 'https://idp.another.camer.digital');

export const openaiBase = `${apiOrigin}/openai/v1`;
export const anthropicBase = `${apiOrigin}/anthropic/v1`;

export const ogLocale: Record<Locale, string> = {en: 'en_US', fr: 'fr_FR'};

/**
 * The metadata every page shares: its title and description, the canonical URL, one alternate per language
 * (and `x-default`, the English page), and the Open Graph and Twitter cards. `path` has no locale, e.g. `/models`.
 */
export function pageMetadata(locale: Locale, path: string, title: string, description: string): Metadata {
  const url = `/${locale}${path}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {en: `/en${path}`, fr: `/fr${path}`, 'x-default': `/en${path}`},
    },
    openGraph: {type: 'website', siteName: 'Another', title, description, url, locale: ogLocale[locale], alternateLocale: locales.filter(l => l !== locale).map(l => ogLocale[l])},
    twitter: {card: 'summary_large_image', title, description},
  };
}
