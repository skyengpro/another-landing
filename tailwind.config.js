/** @type {import('tailwindcss').Config} */
// The Swiss spec tokens (docs/content.md, "The look"). Colours are roles whose values are CSS variables in app/styles.css, so
// light and dark share one class name. Spacing is the 4px baseline (Tailwind's own scale: 1 = 4px, so 3 = 12, 6 = 24, 12 = 48,
// 16 = 64, 24 = 96, 32 = 128). Nothing is rounded and nothing has a shadow.
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './content/**/*.mdx', './mdx-components.tsx'],
  theme: {
    extend: {
      colors: {
        page: 'var(--page)', panel: 'var(--panel)', ink: 'var(--ink)', muted: 'var(--muted)', hair: 'var(--hair)', link: 'var(--link)',
        block: {DEFAULT: 'var(--block)', hover: 'var(--block-hover)', active: 'var(--block-active)', on: 'var(--on-block)'},
        cyan: {DEFAULT: 'var(--cyan)', active: 'var(--cyan-active)', on: 'var(--on-cyan)'},
        mark: 'var(--mark)', focus: 'var(--focus)', night: 'var(--night)',
        off: {bg: 'var(--off-bg)', fg: 'var(--off-fg)', line: 'var(--off-line)'},
      },
      fontFamily: {sans: ['var(--font-sans)', 'Helvetica', 'Arial', 'system-ui', 'sans-serif'], mono: ['var(--font-mono)', 'ui-monospace', 'Menlo', 'Consolas', 'monospace']},
      fontSize: {
        display: ['152px', {lineHeight: '144px', letterSpacing: '-.04em', fontWeight: '500'}],
        h2: ['72px', {lineHeight: '72px', letterSpacing: '-.04em', fontWeight: '500'}],
        h3: ['40px', {lineHeight: '40px', letterSpacing: '-.035em', fontWeight: '500'}],
        figure: ['48px', {lineHeight: '48px', letterSpacing: '-.045em', fontWeight: '500'}],
        lead: ['20px', '28px'], body: ['16px', '24px'], small: ['14px', '20px'], label: ['12px', {lineHeight: '16px', letterSpacing: '.06em'}],
      },
      spacing: {gutter: 'var(--gut)', margin: 'var(--m)'},
      maxWidth: {grid: '1440px'},
      borderRadius: {DEFAULT: '0', none: '0', sm: '0', md: '0', lg: '0', xl: '0', '2xl': '0', '3xl': '0', mark: '7px'},
      boxShadow: {},
      transitionTimingFunction: {swiss: 'cubic-bezier(.2,0,0,1)'},
      transitionDuration: {swiss: '120ms'},
    },
  },
  plugins: [],
};
