import {statSync} from 'node:fs';
import path from 'node:path';

// The downloadable brand files, all in public/brand/. The assets page lists exactly these; test/resources.test.mjs reads this file
// and checks that each one exists. Names: another-<design>-on-<surface>[-<px>].<ext>.
export type Design = 'mark' | 'lockup';
export type Surface = 'light' | 'dark';
export type BrandFile = {file: string; format: 'SVG' | 'PNG'; width: number; height: number};

const ratio: Record<Design, [number, number]> = {mark: [1, 1], lockup: [112, 28]};

export const designs: {design: Design; surface: Surface; files: BrandFile[]}[] = (['mark', 'lockup'] as const).flatMap(design =>
  (['light', 'dark'] as const).map(surface => {
    const base = `another-${design}-on-${surface}`;
    const [w, h] = ratio[design];
    const png = (px: number): BrandFile => ({file: `${base}-${px}.png`, format: 'PNG', width: px, height: Math.round(px * h / w)});
    return {design, surface, files: [{file: `${base}.svg`, format: 'SVG', width: w, height: h} as BrandFile, png(512), png(1024)]};
  }));

/** The size of a file in public/brand/, in bytes. Read when the page is built. */
export function fileSize(file: string): number {
  return statSync(path.join(process.cwd(), 'public', 'brand', file)).size;
}

/** `3.2 kB`: decimal units, one decimal below 10. */
export function formatSize(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  const kb = bytes / 1000;
  return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} kB`;
}
