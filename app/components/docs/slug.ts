/** The anchor of a heading: lower case, accents removed, letters and digits joined by hyphens. The page and the "On this page" list use this one rule. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The second-level headings of an MDX source (lines that start with `## `), outside fenced code. */
export function h2Titles(source: string): string[] {
  const titles: string[] = [];
  let fenced = false;
  for (const line of source.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    else if (!fenced && line.startsWith('## ')) titles.push(line.slice(3).trim());
  }
  return titles;
}
