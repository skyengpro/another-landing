import type {MDXComponents} from 'mdx/types';
import Link from 'next/link';

// How the prose of `content/*.mdx` looks: the site's type scale and colours, so an MDX page needs no class names.
const ink = 'text-[#172019] dark:text-[#f0f4eb]';
const muted = 'text-[#4c5a4d] dark:text-[#c3cdc0]';

const components: MDXComponents = {
  h2: props => <h2 className={`mb-3 mt-12 scroll-mt-6 text-[clamp(1.6rem,3vw,2.1rem)] font-extrabold leading-[1.05] tracking-[-.045em] ${ink}`} {...props}/>,
  h3: props => <h3 className={`mb-2 mt-8 text-[1.25rem] font-bold tracking-[-.03em] ${ink}`} {...props}/>,
  p: props => <p className={`my-4 max-w-[72ch] text-[1.04rem] leading-[1.7] ${muted}`} {...props}/>,
  ul: props => <ul className={`my-4 grid max-w-[72ch] list-disc gap-2 pl-6 text-[1.04rem] leading-[1.6] ${muted}`} {...props}/>,
  ol: props => <ol className={`my-4 grid max-w-[72ch] list-decimal gap-2 pl-6 text-[1.04rem] leading-[1.6] ${muted}`} {...props}/>,
  strong: props => <strong className={`font-extrabold ${ink}`} {...props}/>,
  a: ({href = '', ...props}) => href.startsWith('/') ? <Link className="font-bold text-[#345f36] underline decoration-[#a9e2e5] decoration-2 underline-offset-4 dark:text-[#9fd59c]" href={href} {...props}/> : <a className="font-bold text-[#345f36] underline decoration-[#a9e2e5] decoration-2 underline-offset-4 dark:text-[#9fd59c]" href={href} rel="noopener" {...props}/>,
  code: props => <code className="rounded-md bg-[#e6ecdf] px-1.5 py-0.5 font-mono text-[.88em] text-[#172019] dark:bg-[#202b20] dark:text-[#f0f4eb] [pre_&]:bg-transparent [pre_&]:p-0 [pre_&]:text-inherit" {...props}/>,
  pre: props => <pre className="my-5 max-w-full overflow-x-auto rounded-2xl bg-[#111710] p-5 text-[.86rem] leading-[1.6] text-[#e3ecdf]" {...props}/>,
  table: props => <div className="my-6 overflow-x-auto rounded-2xl border border-[#cfdbca] dark:border-[#344436]"><table className="w-full border-collapse text-[.94rem]" {...props}/></div>,
  th: props => <th className="border-b border-[#cfdbca] px-4 py-3 text-left text-[.74rem] font-extrabold uppercase tracking-[.08em] text-[#617062] dark:border-[#344436] dark:text-[#b5c0b2]" {...props}/>,
  td: props => <td className={`border-b border-[#e6ecdf] px-4 py-3 align-top dark:border-[#243024] ${muted}`} {...props}/>,
  blockquote: props => <blockquote className="my-6 rounded-2xl border-l-4 border-[#a9e2e5] bg-[#e6ecdf] px-5 py-1 dark:bg-[#202b20]" {...props}/>,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
