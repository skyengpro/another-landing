import {ButtonLink} from '../ui';
import {resourcesUi} from '../../resources-i18n';
import type {Locale} from '../../site';
import {readColours} from './colours';

// The live parts of the branding page. Everything is a real element drawn with the site's own classes, so the page cannot disagree with the site.
// The mark has the geometry of `.logo` in app/styles.css: a 28 unit square, radius 7, a bar of 16 by 4 at (6, 8) and one of 12 by 4 at (6, 16).

export function LogoMark({className = ''}: {className?: string}) {
  return <svg viewBox="0 0 28 28" aria-hidden="true" className={`res-mark ${className}`}><rect className="sq" width="28" height="28" rx="7"/><rect className="bar1" x="6" y="8" width="16" height="4" rx="2"/><rect className="bar2" x="6" y="16" width="12" height="4" rx="2"/></svg>;
}

/** The mark and the name. Its size is the font size of a `s-<px>` class: the mark is 1.4 em, the gap .6 em. */
export function Lockup({size = 'lg', className = ''}: {size?: 'lg' | '13' | '20'; className?: string}) {
  return <span className={`res-lockup s-${size} ${className}`}><LogoMark/><span>Another</span></span>;
}

function Tile({label, children, tone = 'light', mark}: {label: string; children: React.ReactNode; tone?: 'light' | 'dark'; mark?: '+' | '×'}) {
  return <figure className="res-tile">
    <div className={`res-stage ${tone}`}>{children}</div>
    <figcaption className="mono"><span aria-hidden="true">{mark}</span> {label}</figcaption>
  </figure>;
}

export function LogoShowcase({locale}: {locale: Locale}) {
  const t = resourcesUi[locale].brand;
  return <div className="wide res-grid two">
    <Tile label={t.light}><Lockup/></Tile>
    <Tile label={t.dark} tone="dark"><Lockup/></Tile>
  </div>;
}

export function ClearSpace({locale}: {locale: Locale}) {
  const t = resourcesUi[locale].brand;
  return <div className="wide res-grid two">
    <Tile label={t.clear}><span className="res-clear"><span className="x tl mono">x</span><span className="x br mono">x</span><Lockup/></span></Tile>
    <Tile label={t.min}><span className="res-min"><span><Lockup size="13"/><span className="mono muted">{t.minLockup}</span></span><span><LogoMark className="m16"/><span className="mono muted">{t.minMark}</span></span></span></Tile>
    <p className="mono muted res-note">{t.clearNote}</p>
  </div>;
}

export function DoDont({locale}: {locale: Locale}) {
  const t = resourcesUi[locale].brand;
  const dont = ['stretch', 'rotate', 'colour', 'shadow', 'type', 'contrast'] as const;
  return <div className="wide">
    <div className="res-grid three">
      <Tile label={t.doItems[0]} mark="+"><Lockup/></Tile>
      <Tile label={t.doItems[1]} mark="+"><span className="res-clear"><Lockup/></span></Tile>
      <Tile label={t.doItems[2]} tone="dark" mark="+"><Lockup/></Tile>
    </div>
    <div className="res-grid three res-gap">
      {dont.map((kind, i) => <Tile key={kind} label={t.dontItems[i]} mark="×"><Lockup className={`dont-${kind}`}/></Tile>)}
    </div>
  </div>;
}

export function ColourRoles({locale}: {locale: Locale}) {
  const t = resourcesUi[locale].brand;
  return <div className="wide tablewrap"><table className="res-roles">
    <thead><tr><th scope="col"><span className="sr">Swatch</span></th><th scope="col">{t.token}</th><th scope="col">{t.lightLabel}</th><th scope="col">{t.darkLabel}</th><th scope="col">{t.role}</th></tr></thead>
    <tbody>{readColours().map(c => <tr key={c.name}>
      <td><span className={`res-sw ${c.cls}`} aria-hidden="true"/></td>
      <td><code>--{c.name}</code></td><td><code>{c.light}</code></td><td><code>{c.dark}</code></td><td>{t.roles[c.name]}</td>
    </tr>)}</tbody>
  </table></div>;
}

export function TypeSpecimen({locale}: {locale: Locale}) {
  const t = resourcesUi[locale].brand;
  return <div className="wide res-type">
    <p className="d">{t.display}</p>
    <p className="b">{t.body}</p>
    <p className="mono">{t.mono}</p>
  </div>;
}

export function ButtonAnatomy({locale}: {locale: Locale}) {
  const t = resourcesUi[locale].brand;
  return <div className="wide">
    <div className="res-buttons res-anatomy">
      <ButtonLink href="#button-anatomy">{t.button}</ButtonLink>
      <ButtonLink href="#button-anatomy" variant="secondary">{t.buttonSecondary}</ButtonLink>
      <ButtonLink href="#button-anatomy" disabled>{t.buttonOff}</ButtonLink>
    </div>
    <ol className="res-parts">{t.parts.map(p => <li key={p}>{p}</li>)}</ol>
  </div>;
}
