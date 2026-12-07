import localFont from 'next/font/local';

// Self-hosted, so the page makes no request to a font host. Both families are SIL Open Font License 1.1 (app/fonts/NOTICE.md).
// Inter Tight is one variable file (weights 100 to 900); IBM Plex Mono is two static weights. Latin subset: it covers French.
export const sans = localFont({
  src: './fonts/inter-tight-latin-wght-normal.woff2',
  variable: '--font-inter-tight',
  weight: '100 900',
  display: 'swap',
  fallback: ['Helvetica', 'Arial', 'system-ui', 'sans-serif'],
});

export const mono = localFont({
  src: [
    {path: './fonts/ibm-plex-mono-latin-400-normal.woff2', weight: '400', style: 'normal'},
    {path: './fonts/ibm-plex-mono-latin-500-normal.woff2', weight: '500', style: 'normal'},
  ],
  variable: '--font-plex-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
});
