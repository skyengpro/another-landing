import type {MDXComponents} from 'mdx/types';
import Link from 'next/link';

// How the prose of `content/*.mdx` looks: the `.prose` rules of app/styles.css (the Swiss spec type scale), so an MDX page needs
// no class names. Headings, paragraphs, lists, links, code and blockquotes are styled by element there; only the table needs a
// wrapper, so a wide table scrolls inside its own box instead of widening the page.
const components: MDXComponents = {
  a: ({href = '', ...props}) => href.startsWith('/') ? <Link href={href} {...props}/> : <a href={href} rel="noopener" {...props}/>,
  pre: props => <pre tabIndex={0} {...props}/>,
  table: props => <div className="tablewrap"><table {...props}/></div>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
