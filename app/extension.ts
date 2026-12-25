import type {Locale} from './site';

// The browser extension of the desktop app. Its page and the button to the Chrome Web Store exist only once the store's entry does, and
// the paragraph of the privacy page only once the owner has approved it (docs/sections.md, "The browser extension").

/** The entry in the Chrome Web Store, such as `https://chromewebstore.google.com/detail/<id>`. Empty: `/extension` is a 404 and nothing links to it. */
export const storeUrl: string = '';

/** Whether the owner approved the extension's part of the privacy page. The store asks for it before it reviews the extension. */
export const privacyApproved: boolean = false;

export const extensionUi: Record<Locale, {install: string; app: string; link: string; linkBody: string}> = {
  en: {install: 'Add to Chrome', app: 'Get the desktop app', link: 'Browser extension', linkBody: 'Let your agent use web pages in your own Chrome, with your yes for each site.'},
  fr: {install: 'Ajouter à Chrome', app: 'Obtenir l’app de bureau', link: 'Extension de navigateur', linkBody: 'Laissez votre agent utiliser des pages web dans votre propre Chrome, avec votre accord pour chaque site.'},
};
