import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import {Breadcrumbs, JsonLd, OpenAppButton, PageIntro, card, ink, muted} from '../../components/ui';
import {ui} from '../../i18n';
import type {Meta} from '../../mdx-meta';
import {anthropicBase, isLocale, locales, openaiBase, pageMetadata, siteUrl, type Locale} from '../../site';
import {meta as mcpEn} from '@/content/integrations/mcp.en.mdx';
import {meta as mcpFr} from '@/content/integrations/mcp.fr.mdx';
import {meta as openCodeEn} from '@/content/integrations/opencode.en.mdx';
import {meta as openCodeFr} from '@/content/integrations/opencode.fr.mdx';

export const revalidate = 3600;

const metas: Record<Locale, {opencode: Meta; mcp: Meta}> = {en: {opencode: openCodeEn, mcp: mcpEn}, fr: {opencode: openCodeFr, mcp: mcpFr}};
const copy = {
  en: {title: 'Integrations', eyebrow: 'Build', lead: 'Use Another’s models and tools from the software you already work in. Sign in as yourself, then point your tool at the gateway.', description: 'Connect OpenCode, MCP clients and any OpenAI or Anthropic SDK to the Another LLM gateway.', openai: 'Any OpenAI SDK', openaiBody: 'Set the base URL to', anthropic: 'Any Anthropic SDK', anthropicBody: 'Set the base URL to', more: 'Read the guide'},
  fr: {title: 'Intégrations', eyebrow: 'Développer', lead: 'Utilisez les modèles et les outils d’Another depuis les logiciels où vous travaillez déjà. Connectez-vous en votre nom, puis pointez votre outil vers la passerelle.', description: 'Connectez OpenCode, les clients MCP et tout SDK OpenAI ou Anthropic à la passerelle LLM d’Another.', openai: 'Tout SDK OpenAI', openaiBody: 'Réglez l’URL de base sur', anthropic: 'Tout SDK Anthropic', anthropicBody: 'Réglez l’URL de base sur', more: 'Lire le guide'},
};

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/integrations', copy[locale].title, copy[locale].description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  const cards = [
    {title: metas[locale].opencode.cardTitle ?? metas[locale].opencode.title, body: <>{metas[locale].opencode.cardBody ?? metas[locale].opencode.description}</>, href: `/${locale}/integrations/opencode`},
    {title: metas[locale].mcp.cardTitle ?? metas[locale].mcp.title, body: <>{metas[locale].mcp.cardBody ?? metas[locale].mcp.description}</>, href: `/${locale}/integrations/mcp`},
    {title: t.openai, body: <>{t.openaiBody} <code className="break-all font-mono text-[.86em]">{openaiBase}</code></>, href: `/${locale}/gateway#make-a-call`},
    {title: t.anthropic, body: <>{t.anthropicBody} <code className="break-all font-mono text-[.86em]">{anthropicBase}</code></>, href: `/${locale}/gateway#make-a-call`},
  ];
  return <Shell locale={locale} path="/integrations">
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.integrations, path: '/integrations'}]}/>
    <PageIntro eyebrow={t.eyebrow} title={t.title} lead={t.lead}><OpenAppButton locale={locale}/></PageIntro>
    <ul className="m-0 mt-10 grid list-none grid-cols-1 gap-3.5 p-0 sm:grid-cols-2">{cards.map(item => <li key={item.title}><Link href={item.href} className={`${card} block h-full p-7 no-underline transition hover:-translate-y-0.5`}><h2 className={`m-0 text-[1.35rem] font-bold tracking-[-.035em] ${ink}`}>{item.title}</h2><p className={`mb-0 mt-2 leading-[1.55] ${muted}`}>{item.body}</p><span className="mt-5 inline-block text-[.88rem] font-extrabold text-[#345f36] dark:text-[#9fd59c]">{t.more} →</span></Link></li>)}</ul>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'CollectionPage', name: t.title, url: `${siteUrl}/${locale}/integrations`, inLanguage: locale}}/>
  </Shell>;
}
