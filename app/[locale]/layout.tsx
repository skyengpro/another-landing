import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {mono, sans} from '../fonts';
import QueryProvider from '../query-provider';
import {siteUrl} from '../site';
import '../styles.css';

const supportedLocales = ['en', 'fr'] as const;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {default: 'Another — a calm place to think, and an LLM gateway', template: '%s · Another'},
  description: 'Another is a calm place to think, on every device, with an OpenAI- and Anthropic-compatible LLM gateway for your own tools.',
  applicationName: 'Another',
  openGraph: {siteName: 'Another', type: 'website'},
  robots: {index: true, follow: true},
};

export function generateStaticParams() {
  return supportedLocales.map((locale) => ({locale}));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{children: React.ReactNode; params: Promise<{locale: string}>}>) {
  const {locale} = await params;
  if (!supportedLocales.includes(locale as (typeof supportedLocales)[number])) notFound();
  return <html lang={locale} className={`${sans.variable} ${mono.variable}`}><body><QueryProvider>{children}</QueryProvider></body></html>;
}
