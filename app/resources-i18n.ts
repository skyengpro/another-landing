import type {Locale} from './site';

// The words the resources pages keep in code: the index, the notice on the privacy page, and the labels of the live parts
// (swatches, do and don't tiles, the asset list). The prose of each page is in content/resources/<slug>.{en,fr}.mdx.

/** The date of the last edit of the privacy page, as an ISO date. The notice shows it; change it in the commit that edits the page. */
export const privacyUpdated = '2026-12-21';

/** Where to report a vulnerability in this website: GitHub's private reporting for the site's public repository (SECURITY.md). */
export const reportUrl = 'https://github.com/skyengpro/another-landing/security/advisories/new';

export const resourcesUi = {
  en: {
    title: 'Resources',
    eyebrow: 'Resources',
    lead: 'The logo and the colours, the files you can download, how we handle your data and how we keep access safe.',
    description: 'Brand guidelines, downloadable logo files, the privacy policy and the security practices of Another.',
    open: 'Read',
    all: 'All resources',
    more: 'More resources',
    draft: 'Draft - under legal review',
    draftBody: 'This page is a draft. It describes what we do today. Text in square brackets marks a fact we still have to confirm.',
    reportLink: 'Security tab of the website’s repository',
    updatedLabel: 'Last updated',
    updated: '21 December 2026',
    brand: {
      light: 'On a light surface', dark: 'On a dark surface', clear: 'Clear space', clearNote: 'x is half the height of the mark. Keep x free on every side.',
      min: 'Minimum size', minMark: 'Mark alone: 16 px', minLockup: 'Mark and name: 72 px wide',
      do: 'Do', dont: 'Don’t',
      doItems: ['Use the files from the assets page', 'Keep the clear space', 'Use the light version on a light surface and the dark one on a dark surface'],
      dontItems: ['Stretch or squash it', 'Rotate it', 'Change the colour of a bar', 'Add a shadow', 'Set the name in another typeface', 'Place it on a surface with too little contrast'],
      role: 'Role', token: 'Token', lightLabel: 'Light', darkLabel: 'Dark', roles: {
        page: 'The page background', panel: 'A raised surface, a hover fill, inline code', ink: 'Text, structural rules, the frame of a secondary button',
        muted: 'Secondary text', hair: 'The rule between rows', link: 'Link text', block: 'The green block: the primary button',
        'block-hover': 'The primary button, on hover', 'block-active': 'The primary button, pressed', 'on-block': 'Text on the green block',
        cyan: 'The arrow cell of a button on hover, and a text selection', 'cyan-active': 'The arrow cell, pressed', 'on-cyan': 'Text on cyan',
        mark: 'The accent rule of a quotation', focus: 'The focus outline', night: 'The footer, code and the logo square',
        'off-bg': 'A disabled button: fill', 'off-fg': 'A disabled button: text', 'off-line': 'A disabled button: rule',
      } as Record<string, string>,
      spec: 'Type specimen', display: 'A calm place to think', body: 'Body text sets at 16 on 24, in Inter Tight 400.', mono: 'Label · 12 / 16 · Plex Mono',
      button: 'Primary', buttonSecondary: 'Secondary', buttonOff: 'Disabled',
      parts: ['The label cell, real text', 'A 1 px rule', 'The arrow cell, 48 px square (40 px for the small size)'],
    },
    assets: {
      mark: 'The mark', lockup: 'The mark and name', onLight: 'for light surfaces', onDark: 'for dark surfaces',
      format: 'Format', size: 'Size', file: 'File', download: 'Download', dimensions: 'Dimensions', vector: 'Vector', preview: 'Preview',
      note: 'An SVG has a transparent background and scales to any size.',
    },
  },
  fr: {
    title: 'Ressources',
    eyebrow: 'Ressources',
    lead: 'Le logo et les couleurs, les fichiers à télécharger, la façon dont nous traitons vos données et dont nous protégeons l’accès.',
    description: 'Charte graphique, fichiers du logo à télécharger, politique de confidentialité et pratiques de sécurité d’Another.',
    open: 'Lire',
    all: 'Toutes les ressources',
    more: 'Autres ressources',
    draft: 'Projet - en cours de revue juridique',
    draftBody: 'Cette page est un projet. Elle décrit ce que nous faisons aujourd’hui. Un texte entre crochets signale un fait que nous devons encore confirmer.',
    reportLink: 'onglet Security du dépôt du site',
    updatedLabel: 'Dernière mise à jour',
    updated: '21 décembre 2026',
    brand: {
      light: 'Sur une surface claire', dark: 'Sur une surface sombre', clear: 'Zone de protection', clearNote: 'x vaut la moitié de la hauteur de la marque. Laissez x libre de chaque côté.',
      min: 'Taille minimale', minMark: 'Marque seule : 16 px', minLockup: 'Marque et nom : 72 px de large',
      do: 'À faire', dont: 'À éviter',
      doItems: ['Utiliser les fichiers de la page des fichiers', 'Respecter la zone de protection', 'Utiliser la version claire sur une surface claire et la version sombre sur une surface sombre'],
      dontItems: ['L’étirer ou l’écraser', 'La faire pivoter', 'Changer la couleur d’une barre', 'Ajouter une ombre', 'Composer le nom dans une autre police', 'La placer sur une surface trop peu contrastée'],
      role: 'Rôle', token: 'Jeton', lightLabel: 'Clair', darkLabel: 'Sombre', roles: {
        page: 'Le fond de la page', panel: 'Une surface en relief, un fond au survol, le code en ligne', ink: 'Le texte, les filets de structure, le cadre d’un bouton secondaire',
        muted: 'Le texte secondaire', hair: 'Le filet entre deux lignes', link: 'Le texte d’un lien', block: 'Le bloc vert : le bouton principal',
        'block-hover': 'Le bouton principal, au survol', 'block-active': 'Le bouton principal, pressé', 'on-block': 'Le texte sur le bloc vert',
        cyan: 'La cellule flèche d’un bouton au survol, et la sélection de texte', 'cyan-active': 'La cellule flèche, pressée', 'on-cyan': 'Le texte sur le cyan',
        mark: 'Le filet d’accent d’une citation', focus: 'Le contour de focus', night: 'Le pied de page, le code et le carré du logo',
        'off-bg': 'Un bouton désactivé : fond', 'off-fg': 'Un bouton désactivé : texte', 'off-line': 'Un bouton désactivé : filet',
      } as Record<string, string>,
      spec: 'Spécimen typographique', display: 'Un endroit calme pour penser', body: 'Le texte courant est en 16 sur 24, en Inter Tight 400.', mono: 'Étiquette · 12 / 16 · Plex Mono',
      button: 'Principal', buttonSecondary: 'Secondaire', buttonOff: 'Désactivé',
      parts: ['La cellule du libellé, du vrai texte', 'Un filet de 1 px', 'La cellule flèche, un carré de 48 px (40 px pour la petite taille)'],
    },
    assets: {
      mark: 'La marque', lockup: 'La marque et le nom', onLight: 'pour surfaces claires', onDark: 'pour surfaces sombres',
      format: 'Format', size: 'Taille', file: 'Fichier', download: 'Télécharger', dimensions: 'Dimensions', vector: 'Vectoriel', preview: 'Aperçu',
      note: 'Un SVG a un fond transparent et s’adapte à toute taille.',
    },
  },
} satisfies Record<Locale, unknown>;
