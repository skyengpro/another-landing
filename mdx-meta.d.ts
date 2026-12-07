// Every MDX file of `content/` exports `meta`, the page's title, description and lead (docs/content.md).
// The default export is declared here too: TypeScript 7 no longer merges this pattern declaration with the one in `@types/mdx`.
declare module '*.mdx' {
  import type {Element, MDXProps} from 'mdx/types';
  export default function MDXContent(props: MDXProps): Element;
  export const meta: {title: string; description: string; eyebrow: string; lead: string; cardTitle?: string; cardBody?: string};
}
