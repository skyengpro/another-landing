import Link from 'next/link';

/** A little inline Markdown for table cells that are props: `code` and [text](link). Nothing else, so a cell stays plain text. */
export function Inline({text}: {text: string}) {
  const parts = text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return <>{parts.map((part, index) => {
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return link[2].startsWith('/') ? <Link key={index} href={link[2]}>{link[1]}</Link> : <a key={index} href={link[2]} rel="noopener">{link[1]}</a>;
    return <span key={index}>{part}</span>;
  })}</>;
}
