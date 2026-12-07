import type {MDXComponents} from 'mdx/types';
import type {Locale} from '../../site';
import {BaseUrls, Endpoint, Events, Limits, Params, Sample, Statuses, Table} from './blocks';
import {slugify} from './slug';

type Props<T> = Omit<T, 'locale'>;

function textOf(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (node && typeof node === 'object' && 'props' in node) return textOf((node as {props: {children?: React.ReactNode}}).props.children);
  return '';
}

/**
 * The components an MDX page of content/docs may use, bound to its language: `<Endpoint>`, `<Params>`, `<Statuses>`, `<Events>`,
 * `<Limits>` and `<Sample>`. `h2` gets the anchor the "On this page" list links to.
 */
export function docComponents(locale: Locale): MDXComponents {
  return {
    h2: ({children}) => <h2 id={slugify(textOf(children))}>{children}</h2>,
    Endpoint: (props: Props<Parameters<typeof Endpoint>[0]>) => <Endpoint locale={locale} {...props}/>,
    Params: (props: Props<Parameters<typeof Params>[0]>) => <Params locale={locale} {...props}/>,
    Statuses: (props: Props<Parameters<typeof Statuses>[0]>) => <Statuses locale={locale} {...props}/>,
    Events: (props: Props<Parameters<typeof Events>[0]>) => <Events locale={locale} {...props}/>,
    Limits: (props: Props<Parameters<typeof Limits>[0]>) => <Limits locale={locale} {...props}/>,
    Sample: (props: Props<Parameters<typeof Sample>[0]>) => <Sample locale={locale} {...props}/>,
    Table: (props: Parameters<typeof Table>[0]) => <Table {...props}/>,
    BaseUrls: () => <BaseUrls locale={locale}/>,
  };
}
