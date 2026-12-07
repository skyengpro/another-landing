import Link from 'next/link';
import {ui} from '../i18n';
import {siteUrl, webAppUrl, type Locale} from '../site';

/** The logo mark: a night square (the only rounded thing on the site, 7px) with two bars. */
export function Mark() {
  return <span className="logo" aria-hidden="true"><i/><i/></span>;
}

/** A mono label: `00 / Another`, `Datasheet`. */
export function Label({children, muted = false}: {children: React.ReactNode; muted?: boolean}) {
  return <span className={`mono${muted ? ' muted' : ''}`}>{children}</span>;
}

// ---- The button: label cell | 1px rule | arrow cell (docs/content.md, "The button") ---------------------------------------
// States are CSS (app/styles.css, `.btn`): default, hover, active, focus-visible, disabled and loading. A disabled button cannot be
// hovered, pressed or focused; a loading button cannot be pressed (it is `aria-busy`) but keeps its place in the tab order.

type Variant = 'primary' | 'secondary';
type Look = {variant?: Variant; size?: 'md' | 'sm'; icon?: 'arrow' | 'down' | 'index'; index?: string; loading?: boolean; className?: string};

const arrowUp = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M4 12L12 4M5 4h7v7"/></svg>;
const arrowDown = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M8 2v11M3.5 8.5L8 13l4.5-4.5"/></svg>;

function classes({variant = 'primary', size = 'md', className}: Look) {
  return `btn ${variant === 'primary' ? 'btn-primary' : 'btn-secondary'}${size === 'sm' ? ' sm' : ''}${className ? ` ${className}` : ''}`;
}

/** The two cells. The label is real text; the second cell is decoration (the arrow, an index, or the loading bars). */
function Cells({icon = 'arrow', index, children}: Pick<Look, 'icon' | 'index'> & {children: React.ReactNode}) {
  return <>
    <span className="btn-label">{children}</span>
    <span className="btn-cell" aria-hidden="true">{icon === 'index' ? <span className="idx">{index}</span> : icon === 'down' ? arrowDown : arrowUp}<span className="spin"><i/><i/><i/></span></span>
  </>;
}

export function Button({variant, size, icon, index, loading, className, children, disabled, ...rest}: Look & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...rest} className={classes({variant, size, className})} disabled={disabled} aria-busy={loading || undefined}><Cells icon={icon} index={index}>{children}</Cells></button>;
}

export function ButtonLink({variant, size, icon, index, loading, className, href, disabled, children, ...rest}: Look & {href: string; disabled?: boolean} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const props = {...rest, className: classes({variant, size, className}), 'aria-busy': loading || undefined, ...(disabled ? {'aria-disabled': true as const, tabIndex: -1} : {})};
  const cells = <Cells icon={icon} index={index}>{children}</Cells>;
  return href.startsWith('/') ? <Link href={href} {...props}>{cells}</Link> : <a href={href} {...props}>{cells}</a>;
}

/** The secondary look, as props: `<ButtonLink {...secondaryButton} icon="down" href="/en/download">`. */
export const secondaryButton = {variant: 'secondary'} as const;

/** The leading call to action: the web app, in the same tab, so "back" returns here. */
export function OpenAppButton({locale, size}: {locale: Locale; size?: 'md' | 'sm'}) {
  return <ButtonLink href={webAppUrl} size={size} data-cta="web-app">{ui[locale].openApp}</ButtonLink>;
}

/** "Talk to us": the contact form. Every such call to action points here, never at the web app. */
export function ContactButton({locale, secondary}: {locale: Locale; secondary?: boolean}) {
  return <ButtonLink {...(secondary ? secondaryButton : {})} href={`/${locale}/contact`} data-cta="contact">{ui[locale].contactUs}</ButtonLink>;
}

export function JsonLd({data}: {data: object}) {
  // JSON-LD is data, not script: `<` is escaped so a value can never close the element.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}/>;
}

export function Breadcrumbs({locale, trail}: {locale: Locale; trail: {name: string; path: string}[]}) {
  const items = [{name: 'Another', path: ''}, ...trail];
  return <>
    <nav aria-label={ui[locale].breadcrumb} className="crumbs mono">
      <ol>{items.map((item, index) => <li key={item.path}>{index > 0 && <span aria-hidden="true">/ </span>}{index === items.length - 1 ? <span aria-current="page">{item.name}</span> : <Link href={`/${locale}${item.path}`}>{item.name}</Link>}</li>)}</ol>
    </nav>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((item, index) => ({'@type': 'ListItem', position: index + 1, name: item.name, item: `${siteUrl}/${locale}${item.path}`}))}}/>
  </>;
}

/** The head of an inner page: a mono eyebrow row, the one `h1` at display size, then the lead and the actions on the grid. */
export function PageIntro({eyebrow, title, lead, children}: {eyebrow: React.ReactNode; title: string; lead: string; children?: React.ReactNode}) {
  return <section className="intro">
    <div className="g hero-meta"><span className="mono m1">{eyebrow}</span></div>
    <div className="g"><h1>{title}</h1></div>
    <div className="g hero-body"><div className="lead"><p>{lead}</p></div>{children && <div className="acts">{children}</div>}</div>
  </section>;
}

export function AlphaBadge({locale}: {locale: Locale}) {
  return <span className="mono tagme">{ui[locale].alpha}</span>;
}
