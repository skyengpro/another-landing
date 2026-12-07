# The look

The site follows the "Swiss spec" design: flush-left type on a visible grid, one solid green block, 1px rules, no radius, no shadow, no gradient. The tokens are in [tailwind.config.js](../tailwind.config.js) (class names by role) and [app/styles.css](../app/styles.css) (the CSS variables, light and dark). Dark follows `prefers-color-scheme`. There is no manual toggle.

| Token | Light | Dark |
|---|---|---|
| `page` / `panel` | `#f4f7ef` / `#eaf0e3` | `#0e130e` / `#151c15` |
| `ink` (text, structural rules) / `muted` | `#172019` / `#566657` | `#eef3ea` / `#a4b2a3` |
| `hair` (row rules) | `#c3cfbc` | `#2b372b` |
| `block` (the green button) | `#345f36` | `#3f7542` |
| `cyan` (hover cell, focus in dark) | `#a9e2e5` | `#a9e2e5` |
| `night` (footer, code) | `#111710` | `#111710` (code `#080b08`) |

- **Type:** Inter Tight (variable) and IBM Plex Mono, both under the SIL Open Font License 1.1. The files are in [app/fonts/](../app/fonts/NOTICE.md) and load through `next/font/local` ([app/fonts.ts](../app/fonts.ts)), so no page asks a font host for anything. Scale: display 152/144, H2 72/72, H3 40/40, lead 20/28, body 16/24, small 14/20, mono label 12/16, figures 48/48. The sizes step down at 1200 px and again at 720 px.
- **Grid:** 12 columns with a 16px gutter, a 32px margin and a 1440px maximum; 4 columns, 16px margin and 12px gutter under 720 px. Spacing is the 4px baseline.
- **Motion:** 120 ms, colour fills and a 2px arrow nudge. `prefers-reduced-motion` turns it off.

## The button

`Button` and `ButtonLink` in [app/components/ui.tsx](../app/components/ui.tsx) are one row of cells: the label, a 1px rule, and a 48px arrow cell (40px for `size="sm"`, as in the header). Variants: `primary` (solid green) and `secondary` (1px ink frame). The cell can hold an arrow, a download arrow or an index (`icon="index"`). The states are in CSS: default, hover, active, focus-visible (2px outline, 2px offset), disabled and loading (`aria-busy`, three stepping bars). The site has no keyboard shortcut and no key hint in a button.

`OpenAppButton` is the leading action: the first button of the home hero and the only button in the header bar.

## Components

| Part | File |
|---|---|
| Header: 64px bar, active link underlined; a menu (`details`, no JavaScript) under 1100 px | [site-header.tsx](../app/components/site-header.tsx) |
| Footer: night block, links, the wordmark | [site-footer.tsx](../app/components/site-footer.tsx) |
| Price list: 12-column rows, big figures, a 4px bar under the lowest price of a column, 2-up blocks on a phone | [model-table.tsx](../app/components/model-table.tsx) |
| Code box with a Copy button | [code.tsx](../app/components/code.tsx), `copy-button.tsx` |
| Prose of the MDX pages | `.prose` in [styles.css](../app/styles.css), [mdx-components.tsx](../mdx-components.tsx) |
| Model datasheet: the four figures, the specification, the request, a worked example | `app/[locale]/models/[model]/page.tsx` |

The worked example on a datasheet prices 1M input and 100k output tokens (none cached) from the model's live prices. The hero figures on the home page (model count, lowest input, longest context) are read from the same list.

## Related

- [Content](content.md): the pages, the model catalogue and the metadata.
