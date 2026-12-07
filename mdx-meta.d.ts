// Every MDX file of `content/` exports `meta`, the page's title, description and lead (docs/content.md).
declare module '*.mdx' {
  export const meta: {title: string; description: string; eyebrow: string; lead: string; cardTitle?: string; cardBody?: string};
}
