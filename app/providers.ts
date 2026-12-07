import type {Locale} from './site';

// The upstream providers behind the gateway, by the id each model note names. Every claim here comes from the gateway's
// configuration or from the provider's own published page, with the date it was read. Never print an internal host name, a cluster
// name or a provider id of the configuration: Another's own servers are "llama.cpp" and "whisper.cpp".
export type ProviderId = 'deepinfra' | 'another-llama' | 'another-whisper';

export const providerOrder: ProviderId[] = ['deepinfra', 'another-llama', 'another-whisper'];

export type ProviderText = {
  name: string;
  /** Where the model runs, in one line. */
  runs: string;
  /** What happens to the request data, as bullet lines. Each is sourced or left out. */
  data: string[];
  /** The page the data lines come from, with the date it was read (third-party facts only). */
  source?: {url: string; read: string};
  note?: string;
};

export const dataPolicyUrl = 'https://docs.deepinfra.com/account/data-privacy';

export const providers: Record<ProviderId, Record<Locale, ProviderText>> = {
  deepinfra: {
    en: {
      name: 'DeepInfra',
      runs: 'DeepInfra’s GPU cloud, reached over its OpenAI-compatible API. Language, speech-to-text and text-to-speech models.',
      data: [
        'DeepInfra says it does not store the data you submit to its APIs on disk: input is held in memory and deleted once inference is complete.',
        'DeepInfra says it does not log the content of requests, only debugging metadata such as the request id, the cost and the sampling parameters.',
        'DeepInfra says it does not use data submitted to its APIs for training, except for Google and Anthropic models, which Another does not serve.',
      ],
      source: {url: dataPolicyUrl, read: '2026-12-07'},
      note: 'Verified means read on the date shown, on the page linked. It is DeepInfra’s statement, not an audit by Another.',
    },
    fr: {
      name: 'DeepInfra',
      runs: 'Le cloud GPU de DeepInfra, atteint par son API compatible OpenAI. Modèles de langage, de parole en texte et de synthèse vocale.',
      data: [
        'DeepInfra indique ne pas stocker sur disque les données envoyées à ses API : l’entrée reste en mémoire et est supprimée une fois l’inférence terminée.',
        'DeepInfra indique ne pas journaliser le contenu des requêtes, seulement des métadonnées de débogage comme l’identifiant de requête, le coût et les paramètres d’échantillonnage.',
        'DeepInfra indique ne pas utiliser les données envoyées à ses API pour entraîner des modèles, sauf pour les modèles de Google et d’Anthropic, qu’Another ne sert pas.',
      ],
      source: {url: dataPolicyUrl, read: '2026-12-07'},
      note: 'Vérifié signifie lu à la date indiquée, sur la page liée. C’est la déclaration de DeepInfra, pas un audit d’Another.',
    },
  },
  'another-llama': {
    en: {
      name: 'Another’s own servers (llama.cpp)',
      runs: 'A llama.cpp server that Another operates. It answers one request at a time per model, and a model that is asleep is slow to answer.',
      data: ['The gateway sends the request to a server Another operates, not to a third-party model host.'],
    },
    fr: {
      name: 'Les serveurs d’Another (llama.cpp)',
      runs: 'Un serveur llama.cpp qu’Another exploite. Il traite une requête à la fois par modèle, et un modèle en veille est lent à répondre.',
      data: ['La passerelle envoie la requête à un serveur qu’Another exploite, pas à un hébergeur de modèles tiers.'],
    },
  },
  'another-whisper': {
    en: {
      name: 'Another’s own servers (whisper.cpp)',
      runs: 'A whisper.cpp server that Another operates. It serves the one model it was started with, one request at a time, so a call can wait. It is up only when Another runs it.',
      data: ['The gateway sends the audio to a server Another operates, not to a third-party model host.'],
    },
    fr: {
      name: 'Les serveurs d’Another (whisper.cpp)',
      runs: 'Un serveur whisper.cpp qu’Another exploite. Il sert le seul modèle avec lequel il a été lancé, une requête à la fois : un appel peut donc attendre. Il n’est disponible que lorsqu’Another le fait tourner.',
      data: ['La passerelle envoie l’audio à un serveur qu’Another exploite, pas à un hébergeur de modèles tiers.'],
    },
  },
};

export const providerName = (id: ProviderId, locale: Locale): string => providers[id][locale].name;
