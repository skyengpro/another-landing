import {readFileSync} from 'node:fs';
import path from 'node:path';

// The colour roles, read from app/styles.css when the page is built, so the page shows the values that file defines and cannot drift from it.
// Light is the first `:root` block. Dark is the `:root` block inside `@media (prefers-color-scheme:dark)`; a role it leaves out keeps its light value.

/** The roles the page shows, in order, with the class that paints them (written out in full so Tailwind sees each one). */
export const roles = [
  ['page', 'bg-page'], ['panel', 'bg-panel'], ['ink', 'bg-ink'], ['muted', 'bg-muted'], ['hair', 'bg-hair'], ['link', 'bg-link'],
  ['block', 'bg-block'], ['block-hover', 'bg-block-hover'], ['block-active', 'bg-block-active'], ['on-block', 'bg-block-on'],
  ['cyan', 'bg-cyan'], ['cyan-active', 'bg-cyan-active'], ['on-cyan', 'bg-cyan-on'],
  ['mark', 'bg-mark'], ['focus', 'bg-focus'], ['night', 'bg-night'],
  ['off-bg', 'bg-off-bg'], ['off-fg', 'bg-off-fg'], ['off-line', 'bg-off-line'],
] as const;

function declarations(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--([a-z-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\b/g)) out[name] = value.toLowerCase();
  return out;
}

export function readColours(): {name: string; cls: string; light: string; dark: string}[] {
  const css = readFileSync(path.join(process.cwd(), 'app', 'styles.css'), 'utf8');
  const light = declarations(/:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? '');
  const dark = {...light, ...declarations(/prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? '')};
  return roles.map(([name, cls]) => {
    if (!light[name]) throw new Error(`app/styles.css defines no --${name}`);
    return {name, cls, light: light[name], dark: dark[name]};
  });
}
