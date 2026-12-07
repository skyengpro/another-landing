import type {Locale} from './site';

// The words of the documentation pages (app/[locale]/docs, app/components/docs). The text of each page is in content/docs.
type Words = {
  eyebrow: string;
  apiEyebrow: string;
  indexTitle: string;
  indexDescription: string;
  indexLead: string;
  groups: {start: string; concepts: string; api: string};
  menu: string;
  overview: string;
  onThisPage: string;
  prev: string;
  next: string;
  baseUrls: {title: string; surface: string; url: string; openai: string; anthropic: string; speech: string; idp: string};
  conventions: {title: string; items: string[]};
  table: {name: string; type: string; required: string; default: string; description: string; status: string; code: string; error: string; when: string; event: string; limit: string; value: string; over: string; yes: string; no: string};
  endpoint: {auth: string; authRequired: string; authNone: string; authSigned: string; authClient: string; baseUrl: string; requestBody: string; responseBody: string; deprecated: string};
};

export const docsUi: Record<Locale, Words> = {
  en: {
    eyebrow: 'Documentation',
    apiEyebrow: 'API reference',
    indexTitle: 'Documentation',
    indexDescription: 'How to sign in, call the Another LLM Gateway and read its answers: each endpoint with its inputs, outputs, errors and limits.',
    indexLead: 'Everything you need to call the gateway: how to sign in, then each endpoint with what it expects, what it returns, which errors it can give and which limits apply.',
    groups: {start: 'Getting started', concepts: 'Concepts', api: 'API reference'},
    menu: 'Documentation menu',
    overview: 'Overview',
    onThisPage: 'On this page',
    prev: 'Previous',
    next: 'Next',
    baseUrls: {title: 'Base URLs', surface: 'Surface', url: 'Base URL', openai: 'OpenAI compatible', anthropic: 'Anthropic compatible', speech: 'Live speech (WebSocket)', idp: 'Sign in'},
    conventions: {
      title: 'Conventions',
      items: [
        'Requests and answers are JSON (UTF-8), except the audio upload (multipart) and the streams (server-sent events).',
        'Every call except the model lists needs a bearer access token. There are no API keys.',
        'Field names, JSON and code are the same in English and French. Only the prose changes.',
        'Prices are not repeated on these pages. See the [pricing page](/en/pricing).',
      ],
    },
    table: {name: 'Name', type: 'Type', required: 'Required', default: 'Default', description: 'Description', status: 'Status', code: 'Code', error: 'Error type', when: 'When', event: 'Event', limit: 'Limit', value: 'Value', over: 'Over the limit', yes: 'Yes', no: 'No'},
    endpoint: {auth: 'Authentication', authRequired: 'Required: bearer access token', authNone: 'None: public', authSigned: 'Not open to third parties: signed requests from Another apps only', authClient: 'Client id only, no secret', baseUrl: 'Base URL', requestBody: 'Request body', responseBody: 'Response body', deprecated: 'Deprecated'},
  },
  fr: {
    eyebrow: 'Documentation',
    apiEyebrow: 'Référence de l’API',
    indexTitle: 'Documentation',
    indexDescription: 'Comment se connecter, appeler la passerelle LLM d’Another et lire ses réponses : chaque endpoint avec ses entrées, ses sorties, ses erreurs et ses limites.',
    indexLead: 'Tout ce qu’il faut pour appeler la passerelle : la connexion, puis chaque endpoint avec ce qu’il attend, ce qu’il renvoie, les erreurs possibles et les limites.',
    groups: {start: 'Pour commencer', concepts: 'Notions', api: 'Référence de l’API'},
    menu: 'Menu de la documentation',
    overview: 'Vue d’ensemble',
    onThisPage: 'Sur cette page',
    prev: 'Précédent',
    next: 'Suivant',
    baseUrls: {title: 'URL de base', surface: 'Interface', url: 'URL de base', openai: 'Compatible OpenAI', anthropic: 'Compatible Anthropic', speech: 'Voix en direct (WebSocket)', idp: 'Connexion'},
    conventions: {
      title: 'Conventions',
      items: [
        'Les requêtes et les réponses sont en JSON (UTF-8), sauf l’envoi d’audio (multipart) et les flux (événements serveur, SSE).',
        'Tout appel, sauf les listes de modèles, demande un jeton d’accès porteur (bearer). Il n’y a pas de clé d’API.',
        'Les noms de champs, le JSON et le code sont identiques en français et en anglais. Seul le texte change.',
        'Les prix ne sont pas répétés dans ces pages. Voir la [page des tarifs](/fr/pricing).',
      ],
    },
    table: {name: 'Nom', type: 'Type', required: 'Requis', default: 'Défaut', description: 'Description', status: 'Statut', code: 'Code', error: 'Type d’erreur', when: 'Quand', event: 'Événement', limit: 'Limite', value: 'Valeur', over: 'Au-delà', yes: 'Oui', no: 'Non'},
    endpoint: {auth: 'Authentification', authRequired: 'Requise : jeton d’accès porteur (bearer)', authNone: 'Aucune : public', authSigned: 'Fermé aux tiers : requêtes signées des apps Another uniquement', authClient: 'Identifiant client seul, sans secret', baseUrl: 'URL de base', requestBody: 'Corps de la requête', responseBody: 'Corps de la réponse', deprecated: 'Obsolète'},
  },
};
