import {docsUi} from '../../docs-i18n';
import {anthropicBase, apiOrigin, idpOrigin, openaiBase, type Locale} from '../../site';
import {samples} from '@/content/docs/samples';
import {CodeBlock} from '../code';
import {Inline} from './inline';

// The reusable parts of a documentation page. An MDX file carries the prose and the data (rows, paths); these draw them.
// Each is built for one locale by `docComponents` (./index.tsx), so a table header or a "Yes" is in the page's language.

export type Row = {name: string; type: string; required?: boolean | string; default?: string; description: string};
export type StatusRow = {status: number | string; code?: string; type?: string; when: string};
export type EventRow = {event: string; when: string};
export type LimitRow = {name: string; value: string; over?: string};

const bases = {
  openai: openaiBase,
  anthropic: anthropicBase,
  speech: `${apiOrigin.replace(/^https:/, 'wss:')}/speech/v1`,
  idp: idpOrigin,
} as const;

type Method = 'GET' | 'POST' | 'DELETE';

/** The head of an API reference page: method, address, who may call it and what the body is. The base URL comes from app/site.ts. */
export function Endpoint({locale, method, path, base, auth, request, response, deprecated = false}: {
  locale: Locale; method: Method; path: string; base: keyof typeof bases; auth: 'required' | 'none' | 'signed' | 'client';
  request?: string; response?: string; deprecated?: boolean;
}) {
  const t = docsUi[locale].endpoint;
  const authText = {required: t.authRequired, none: t.authNone, signed: t.authSigned, client: t.authClient}[auth];
  return <div className="ep wide">
    <div className="ep-line">
      <span className={`ep-m ep-${method.toLowerCase()}`}>{method}</span>
      <code className="ep-url"><span className="muted">{bases[base]}</span>{path}</code>
      {deprecated && <span className="ep-tag mono">{t.deprecated}</span>}
    </div>
    <dl className="ep-meta">
      <dt className="mono">{t.auth}</dt><dd>{authText}</dd>
      {request && <><dt className="mono">{t.requestBody}</dt><dd><code>{request}</code></dd></>}
      {response && <><dt className="mono">{t.responseBody}</dt><dd><code>{response}</code></dd></>}
    </dl>
  </div>;
}

function Wrap({children, label}: {children: React.ReactNode; label?: string}) {
  return <div className="tablewrap wide" role="region" aria-label={label} tabIndex={0}>{children}</div>;
}

/** A table of fields: name, type, and (when any row has them) required and default, then the description. */
export function Params({locale, rows, label}: {locale: Locale; rows: Row[]; label?: string}) {
  const t = docsUi[locale].table;
  const hasRequired = rows.some(row => row.required !== undefined);
  const hasDefault = rows.some(row => row.default !== undefined);
  const yes = (value: boolean | string | undefined) => value === undefined ? '' : value === true ? t.yes : value === false ? t.no : value;
  return <Wrap label={label}>
    <table className="dt">
      <thead><tr><th>{t.name}</th><th>{t.type}</th>{hasRequired && <th>{t.required}</th>}{hasDefault && <th>{t.default}</th>}<th>{t.description}</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.name}>
        <td><code>{row.name}</code></td>
        <td><code className="ty">{row.type}</code></td>
        {hasRequired && <td className="nw">{yes(row.required)}</td>}
        {hasDefault && <td>{row.default === undefined ? '' : <code>{row.default}</code>}</td>}
        <td><Inline text={row.description}/></td>
      </tr>)}</tbody>
    </table>
  </Wrap>;
}

/** The statuses a call can return, with the error code and what causes each. */
export function Statuses({locale, rows}: {locale: Locale; rows: StatusRow[]}) {
  const t = docsUi[locale].table;
  const hasCode = rows.some(row => row.code);
  const hasType = rows.some(row => row.type);
  return <Wrap>
    <table className="dt">
      <thead><tr><th>{t.status}</th>{hasCode && <th>{t.code}</th>}{hasType && <th>{t.error}</th>}<th>{t.when}</th></tr></thead>
      <tbody>{rows.map((row, index) => <tr key={`${row.status}-${row.code ?? index}`}>
        <td className="nw"><code>{row.status}</code></td>
        {hasCode && <td>{row.code ? <code>{row.code}</code> : ''}</td>}
        {hasType && <td>{row.type ? <code>{row.type}</code> : ''}</td>}
        <td><Inline text={row.when}/></td>
      </tr>)}</tbody>
    </table>
  </Wrap>;
}

/** The events of a stream, in the order they arrive. */
export function Events({locale, rows}: {locale: Locale; rows: EventRow[]}) {
  const t = docsUi[locale].table;
  return <Wrap>
    <table className="dt">
      <thead><tr><th>#</th><th>{t.event}</th><th>{t.when}</th></tr></thead>
      <tbody>{rows.map((row, index) => <tr key={row.event}>
        <td className="nw num">{index + 1}</td>
        <td><code>{row.event}</code></td>
        <td><Inline text={row.when}/></td>
      </tr>)}</tbody>
    </table>
  </Wrap>;
}

/** The limits of an endpoint. */
export function Limits({locale, rows}: {locale: Locale; rows: LimitRow[]}) {
  const t = docsUi[locale].table;
  const hasOver = rows.some(row => row.over);
  return <Wrap>
    <table className="dt">
      <thead><tr><th>{t.limit}</th><th>{t.value}</th>{hasOver && <th>{t.over}</th>}</tr></thead>
      <tbody>{rows.map(row => <tr key={row.name}>
        <td><Inline text={row.name}/></td>
        <td className="nw"><Inline text={row.value}/></td>
        {hasOver && <td><Inline text={row.over ?? ''}/></td>}
      </tr>)}</tbody>
    </table>
  </Wrap>;
}

/** A plain table whose header the page names: facts, settings, anything that is not a field list. Cells take `code` and links. */
export function Table({head, rows}: {head: string[]; rows: string[][]}) {
  return <Wrap>
    <table className="dt">
      <thead><tr>{head.map(cell => <th key={cell}>{cell}</th>)}</tr></thead>
      <tbody>{rows.map(row => <tr key={row[0]}>{row.map((cell, index) => <td key={index}><Inline text={cell}/></td>)}</tr>)}</tbody>
    </table>
  </Wrap>;
}

/** One shared code sample, by id (content/docs/samples.ts). The code is the same in every language. */
export function Sample({locale, id, label}: {locale: Locale; id: keyof typeof samples; label?: string}) {
  const sample = samples[id];
  return <div className="wide"><CodeBlock code={sample.code} label={label ?? sample.label} locale={locale}/></div>;
}

/** The base URLs table of the documentation index, from app/site.ts. */
export function BaseUrls({locale}: {locale: Locale}) {
  const t = docsUi[locale].baseUrls;
  const rows: [string, string][] = [[t.openai, bases.openai], [t.anthropic, bases.anthropic], [t.speech, bases.speech], [t.idp, bases.idp]];
  return <Wrap label={t.title}>
    <table className="dt">
      <thead><tr><th>{t.surface}</th><th>{t.url}</th></tr></thead>
      <tbody>{rows.map(([name, url]) => <tr key={url}><td>{name}</td><td><code>{url}</code></td></tr>)}</tbody>
    </table>
  </Wrap>;
}
