import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import {Breadcrumbs, JsonLd, PageIntro} from '../../components/ui';
import {limits, topicFrom, topics, type Topic} from '../../contact';
import {ui} from '../../i18n';
import {isLocale, pageMetadata, siteUrl} from '../../site';

// Rendered on each request: the form carries the time it was made, which the handler checks (a form sent sooner than 3 seconds
// after it was made is not a person). Rules and threats: docs/contact.md.
export const dynamic = 'force-dynamic';

const copy = {
  en: {
    title: 'Contact us', eyebrow: 'Contact',
    lead: 'Tell us what you need: the products, a deployment on your own servers, a partnership or a press question. A person reads every message.',
    description: 'Contact the Another team about the products, an on-prem or custom deployment, a partnership or press.',
    name: 'Your name', email: 'Email', emailHint: 'Where we reply.', company: 'Company', optional: 'optional', topic: 'Topic', message: 'Message', messageHint: `Up to ${limits.message.toLocaleString('en-US')} characters.`,
    trap: 'Leave this field empty', send: 'Send the message',
    topics: {products: 'The products', 'on-prem': 'On-prem or custom deployment', partnership: 'Partnership', press: 'Press', 'account-deletion': 'Delete my account', other: 'Other'} satisfies Record<Topic, string>,
    privacy: 'What we do with this form', privacyBody: 'We keep your message in our operator logs so a person can read it and reply. Details and retention are on the', privacyLink: 'privacy page',
    sentTitle: 'Thank you. We got your message.', sentBody: 'We will reply to the email you gave. You can close this page.', again: 'Send another message',
    errorTitle: 'The message was not sent',
    errors: {
      invalid: 'The form could not be read. Reload the page and try again.',
      name: 'Enter your name, up to 100 characters.',
      email: 'Enter an email address we can reply to, such as name@example.com.',
      company: 'The company name is too long: 120 characters at most.',
      topic: 'Choose a topic from the list.',
      message: `Write a message of 10 to ${limits.message.toLocaleString('en-US')} characters.`,
      too_fast: 'That was very quick. Wait a few seconds and send it again.',
      rate: 'Too many messages from your network. Wait ten minutes and try again.',
    },
  },
  fr: {
    title: 'Nous contacter', eyebrow: 'Contact',
    lead: 'Dites-nous ce qu’il vous faut : les produits, un déploiement sur vos propres serveurs, un partenariat ou une question de presse. Une personne lit chaque message.',
    description: 'Contactez l’équipe Another pour les produits, un déploiement sur site ou sur mesure, un partenariat ou la presse.',
    name: 'Votre nom', email: 'E-mail', emailHint: 'Là où nous répondons.', company: 'Entreprise', optional: 'facultatif', topic: 'Sujet', message: 'Message', messageHint: `Jusqu’à ${limits.message.toLocaleString('fr-FR')} caractères.`,
    trap: 'Laissez ce champ vide', send: 'Envoyer le message',
    topics: {products: 'Les produits', 'on-prem': 'Déploiement sur site ou sur mesure', partnership: 'Partenariat', press: 'Presse', 'account-deletion': 'Supprimer mon compte', other: 'Autre'} satisfies Record<Topic, string>,
    privacy: 'Ce que nous faisons de ce formulaire', privacyBody: 'Nous gardons votre message dans nos journaux d’exploitation, pour qu’une personne le lise et réponde. Le détail et la durée de conservation sont sur la', privacyLink: 'page de confidentialité',
    sentTitle: 'Merci. Nous avons bien reçu votre message.', sentBody: 'Nous répondrons à l’e-mail que vous avez indiqué. Vous pouvez fermer cette page.', again: 'Envoyer un autre message',
    errorTitle: 'Le message n’a pas été envoyé',
    errors: {
      invalid: 'Le formulaire n’a pas pu être lu. Rechargez la page et réessayez.',
      name: 'Indiquez votre nom, 100 caractères au plus.',
      email: 'Indiquez une adresse e-mail à laquelle nous pouvons répondre, comme nom@exemple.com.',
      company: 'Le nom de l’entreprise est trop long : 120 caractères au plus.',
      topic: 'Choisissez un sujet dans la liste.',
      message: `Écrivez un message de 10 à ${limits.message.toLocaleString('fr-FR')} caractères.`,
      too_fast: 'C’était très rapide. Attendez quelques secondes et envoyez de nouveau.',
      rate: 'Trop de messages depuis votre réseau. Attendez dix minutes et réessayez.',
    },
  },
} as const;

type ErrorKey = keyof (typeof copy)['en']['errors'];
const isError = (value: string | undefined): value is ErrorKey => value !== undefined && value in copy.en.errors;

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/contact', copy[locale].title, copy[locale].description);
}

export default async function Page({params, searchParams}: {params: Promise<{locale: string}>; searchParams: Promise<{sent?: string; error?: string; topic?: string | string[]}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const {sent, error, topic} = await searchParams;
  const t = copy[locale];
  const problem = isError(error) ? error : undefined;
  return <Shell locale={locale} path="/contact">
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.contact, path: '/contact'}]}/>
    <PageIntro eyebrow={t.eyebrow} title={t.title} lead={t.lead}/>
    <section className="sec-body" aria-label={t.title}>
      {sent === '1' ? <div className="form-done" role="status"><h2>{t.sentTitle}</h2><p>{t.sentBody}</p><Link className="mono" href={`/${locale}/contact`}>{t.again}</Link></div> : <>
        {problem && <div className="form-error" role="alert"><h2>{t.errorTitle}</h2><p>{t.errors[problem]}</p></div>}
        <form className="form" method="post" action="/api/contact" acceptCharset="utf-8">
          <input type="hidden" name="locale" value={locale}/>
          <input type="hidden" name="rendered" value={Date.now()}/>
          <div className="field"><label htmlFor="c-name">{t.name}</label><input id="c-name" name="name" type="text" required maxLength={limits.name} autoComplete="name"/></div>
          <div className="field"><label htmlFor="c-email">{t.email}</label><input id="c-email" name="email" type="email" required maxLength={limits.email} autoComplete="email" aria-describedby="c-email-hint"/><p id="c-email-hint" className="hint">{t.emailHint}</p></div>
          <div className="field"><label htmlFor="c-company">{t.company} <span className="muted">({t.optional})</span></label><input id="c-company" name="company" type="text" maxLength={limits.company} autoComplete="organization"/></div>
          <div className="field"><label htmlFor="c-topic">{t.topic}</label><select id="c-topic" name="topic" required defaultValue={topicFrom(topic)}>
            <option value="" disabled>-</option>
            {topics.map(topic => <option key={topic} value={topic}>{t.topics[topic]}</option>)}
          </select></div>
          <div className="field wide"><label htmlFor="c-message">{t.message}</label><textarea id="c-message" name="message" required minLength={10} maxLength={limits.message} rows={8} aria-describedby="c-message-hint"/><p id="c-message-hint" className="hint">{t.messageHint}</p></div>
          <div className="hp" aria-hidden="true"><label htmlFor="c-website">{t.trap}</label><input id="c-website" name="website" type="text" tabIndex={-1} autoComplete="off"/></div>
          <div className="acts"><button className="btn btn-primary" type="submit"><span className="btn-label">{t.send}</span></button></div>
          <p className="hint">{t.privacyBody} <Link href={`/${locale}/resources/privacy`}>{t.privacyLink}</Link>.</p>
        </form>
      </>}
    </section>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'ContactPage', name: t.title, description: t.description, url: `${siteUrl}/${locale}/contact`, inLanguage: locale}}/>
  </Shell>;
}
