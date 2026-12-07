import type {Locale} from './site';

// Our own words for each model we serve: what it is good at and where it runs. A model the gateway lists that is missing
// here still gets a page, with the gateway's own description. Keep each claim to what the gateway's list says, or to the
// model's public card.

export type Note = {summary: string; bestFor: string[]; hosting: 'partner' | 'another'};

export const modelNotes: Record<string, Record<Locale, Note>> = {
  'deepseek-v4.1-flash': {
    en: {summary: 'A fast open-weight model with a one-million-token context. It can think before it answers, at the effort you choose, and it calls tools.', bestFor: ['Coding agents and long repositories', 'Long documents in one request', 'Tool calling'], hosting: 'partner'},
    fr: {summary: 'Un modèle rapide à poids ouverts, avec un contexte d’un million de tokens. Il peut réfléchir avant de répondre, à l’effort que vous choisissez, et il appelle des outils.', bestFor: ['Agents de code et grands dépôts', 'De longs documents en une requête', 'Appels d’outils'], hosting: 'partner'},
  },
  'qwen3-235b-a22b-instruct-2507': {
    en: {summary: 'A large mixture-of-experts model that answers directly, with no thinking step. Quick for short tasks such as titles, summaries and extraction.', bestFor: ['Short, quick answers', 'Summaries and titles', 'Structured output'], hosting: 'partner'},
    fr: {summary: 'Un grand modèle à mélange d’experts qui répond directement, sans étape de réflexion. Rapide pour les tâches courtes : titres, résumés, extraction.', bestFor: ['Réponses courtes et rapides', 'Résumés et titres', 'Sortie structurée'], hosting: 'partner'},
  },
  'qwen3-4b-thinking': {
    en: {summary: 'A small model that always thinks before it answers. Low cost per input token, for reasoning on a budget.', bestFor: ['Reasoning on a budget', 'Experiments', 'Tool calling'], hosting: 'another'},
    fr: {summary: 'Un petit modèle qui réfléchit toujours avant de répondre. Peu coûteux par token d’entrée, pour raisonner à petit budget.', bestFor: ['Raisonner à petit budget', 'Expérimentations', 'Appels d’outils'], hosting: 'another'},
  },
  'qwen3-vl-2b-thinking': {
    en: {summary: 'A small vision-language model that reads images and video as well as text, and thinks before it answers.', bestFor: ['Questions about images', 'Screenshots and documents as pictures', 'Short videos'], hosting: 'another'},
    fr: {summary: 'Un petit modèle vision-langage qui lit les images et la vidéo en plus du texte, et réfléchit avant de répondre.', bestFor: ['Questions sur des images', 'Captures d’écran et documents en image', 'Courtes vidéos'], hosting: 'another'},
  },
  'whisper-large-v3-turbo': {
    en: {summary: 'Speech to text with Whisper Large v3 Turbo: quick, multilingual transcription. Another’s dictation uses it by default.', bestFor: ['Dictation', 'Meeting notes', 'Many languages'], hosting: 'partner'},
    fr: {summary: 'La parole en texte avec Whisper Large v3 Turbo : une transcription rapide et multilingue. La dictée d’Another l’utilise par défaut.', bestFor: ['Dictée', 'Notes de réunion', 'De nombreuses langues'], hosting: 'partner'},
  },
  'whisper-large-v3-turbo-local': {
    en: {summary: 'The same Whisper Large v3 Turbo, on Another’s own server, at half the price. It handles one request at a time, so a call can wait.', bestFor: ['Batch transcription', 'The lowest price per hour'], hosting: 'another'},
    fr: {summary: 'Le même Whisper Large v3 Turbo, sur le serveur d’Another, à moitié prix. Il traite une requête à la fois, donc un appel peut attendre.', bestFor: ['Transcription par lots', 'Le prix le plus bas à l’heure'], hosting: 'another'},
  },
  'qwen3-asr-1.7b': {
    en: {summary: 'Qwen3 ASR 1.7B, a compact speech recognition model.', bestFor: ['Transcription', 'Dictation'], hosting: 'partner'},
    fr: {summary: 'Qwen3 ASR 1.7B, un modèle compact de reconnaissance vocale.', bestFor: ['Transcription', 'Dictée'], hosting: 'partner'},
  },
  'voxtral-mini-3b': {
    en: {summary: 'Mistral’s Voxtral Mini 3B, a speech-to-text model.', bestFor: ['Transcription', 'Dictation'], hosting: 'partner'},
    fr: {summary: 'Voxtral Mini 3B de Mistral, un modèle de parole en texte.', bestFor: ['Transcription', 'Dictée'], hosting: 'partner'},
  },
  'kokoro-82m': {
    en: {summary: 'Kokoro 82M, a small text-to-speech model. The gateway lists it; its voice API is not open yet.', bestFor: ['Reading text aloud', 'Short voice replies'], hosting: 'partner'},
    fr: {summary: 'Kokoro 82M, un petit modèle de synthèse vocale. La passerelle le liste ; son API de voix n’est pas encore ouverte.', bestFor: ['Lire un texte à voix haute', 'Courtes réponses vocales'], hosting: 'partner'},
  },
  'chatterbox-multilingual': {
    en: {summary: 'Chatterbox Multilingual, Resemble AI’s multilingual text-to-speech model. The gateway lists it; its voice API is not open yet.', bestFor: ['Reading text aloud', 'Several languages'], hosting: 'partner'},
    fr: {summary: 'Chatterbox Multilingual, le modèle de synthèse vocale multilingue de Resemble AI. La passerelle le liste ; son API de voix n’est pas encore ouverte.', bestFor: ['Lire un texte à voix haute', 'Plusieurs langues'], hosting: 'partner'},
  },
  'qwen3-tts': {
    en: {summary: 'Qwen3 TTS, Qwen’s text-to-speech model. The gateway lists it; its voice API is not open yet.', bestFor: ['Reading text aloud', 'Short voice replies'], hosting: 'partner'},
    fr: {summary: 'Qwen3 TTS, le modèle de synthèse vocale de Qwen. La passerelle le liste ; son API de voix n’est pas encore ouverte.', bestFor: ['Lire un texte à voix haute', 'Courtes réponses vocales'], hosting: 'partner'},
  },
};
