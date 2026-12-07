import {docSlugs, type DocSlug} from '../../sections';
import type {Meta} from '../../mdx-meta';
import type {Locale} from '../../site';
import QuickstartEn, {meta as QuickstartEnMeta} from '@/content/docs/quickstart.en.mdx';
import QuickstartFr, {meta as QuickstartFrMeta} from '@/content/docs/quickstart.fr.mdx';
import AuthenticationEn, {meta as AuthenticationEnMeta} from '@/content/docs/authentication.en.mdx';
import AuthenticationFr, {meta as AuthenticationFrMeta} from '@/content/docs/authentication.fr.mdx';
import ErrorsEn, {meta as ErrorsEnMeta} from '@/content/docs/errors.en.mdx';
import ErrorsFr, {meta as ErrorsFrMeta} from '@/content/docs/errors.fr.mdx';
import RateLimitsEn, {meta as RateLimitsEnMeta} from '@/content/docs/rate-limits.en.mdx';
import RateLimitsFr, {meta as RateLimitsFrMeta} from '@/content/docs/rate-limits.fr.mdx';
import StreamingEn, {meta as StreamingEnMeta} from '@/content/docs/streaming.en.mdx';
import StreamingFr, {meta as StreamingFrMeta} from '@/content/docs/streaming.fr.mdx';
import ApiResponsesEn, {meta as ApiResponsesEnMeta} from '@/content/docs/api/responses.en.mdx';
import ApiResponsesFr, {meta as ApiResponsesFrMeta} from '@/content/docs/api/responses.fr.mdx';
import ApiModelsEn, {meta as ApiModelsEnMeta} from '@/content/docs/api/models.en.mdx';
import ApiModelsFr, {meta as ApiModelsFrMeta} from '@/content/docs/api/models.fr.mdx';
import ApiAudioTranscriptionsEn, {meta as ApiAudioTranscriptionsEnMeta} from '@/content/docs/api/audio-transcriptions.en.mdx';
import ApiAudioTranscriptionsFr, {meta as ApiAudioTranscriptionsFrMeta} from '@/content/docs/api/audio-transcriptions.fr.mdx';
import ApiChatCompletionsEn, {meta as ApiChatCompletionsEnMeta} from '@/content/docs/api/chat-completions.en.mdx';
import ApiChatCompletionsFr, {meta as ApiChatCompletionsFrMeta} from '@/content/docs/api/chat-completions.fr.mdx';
import ApiAnthropicMessagesEn, {meta as ApiAnthropicMessagesEnMeta} from '@/content/docs/api/anthropic-messages.en.mdx';
import ApiAnthropicMessagesFr, {meta as ApiAnthropicMessagesFrMeta} from '@/content/docs/api/anthropic-messages.fr.mdx';
import ApiAnthropicModelsEn, {meta as ApiAnthropicModelsEnMeta} from '@/content/docs/api/anthropic-models.en.mdx';
import ApiAnthropicModelsFr, {meta as ApiAnthropicModelsFrMeta} from '@/content/docs/api/anthropic-models.fr.mdx';
import ApiAudioSpeechEn, {meta as ApiAudioSpeechEnMeta} from '@/content/docs/api/audio-speech.en.mdx';
import ApiAudioSpeechFr, {meta as ApiAudioSpeechFrMeta} from '@/content/docs/api/audio-speech.fr.mdx';
import ApiSpeechStreamEn, {meta as ApiSpeechStreamEnMeta} from '@/content/docs/api/speech-stream.en.mdx';
import ApiSpeechStreamFr, {meta as ApiSpeechStreamFrMeta} from '@/content/docs/api/speech-stream.fr.mdx';

// Every page of `docSlugs` in both languages, imported statically as the other MDX pages are (docs/content.md).
type Page = {Body: typeof QuickstartEn; meta: Meta};
export const pages: Record<DocSlug, Record<Locale, Page>> = {
  'quickstart': {en: {Body: QuickstartEn, meta: QuickstartEnMeta}, fr: {Body: QuickstartFr, meta: QuickstartFrMeta}},
  'authentication': {en: {Body: AuthenticationEn, meta: AuthenticationEnMeta}, fr: {Body: AuthenticationFr, meta: AuthenticationFrMeta}},
  'errors': {en: {Body: ErrorsEn, meta: ErrorsEnMeta}, fr: {Body: ErrorsFr, meta: ErrorsFrMeta}},
  'rate-limits': {en: {Body: RateLimitsEn, meta: RateLimitsEnMeta}, fr: {Body: RateLimitsFr, meta: RateLimitsFrMeta}},
  'streaming': {en: {Body: StreamingEn, meta: StreamingEnMeta}, fr: {Body: StreamingFr, meta: StreamingFrMeta}},
  'api/responses': {en: {Body: ApiResponsesEn, meta: ApiResponsesEnMeta}, fr: {Body: ApiResponsesFr, meta: ApiResponsesFrMeta}},
  'api/models': {en: {Body: ApiModelsEn, meta: ApiModelsEnMeta}, fr: {Body: ApiModelsFr, meta: ApiModelsFrMeta}},
  'api/audio-transcriptions': {en: {Body: ApiAudioTranscriptionsEn, meta: ApiAudioTranscriptionsEnMeta}, fr: {Body: ApiAudioTranscriptionsFr, meta: ApiAudioTranscriptionsFrMeta}},
  'api/audio-speech': {en: {Body: ApiAudioSpeechEn, meta: ApiAudioSpeechEnMeta}, fr: {Body: ApiAudioSpeechFr, meta: ApiAudioSpeechFrMeta}},
  'api/chat-completions': {en: {Body: ApiChatCompletionsEn, meta: ApiChatCompletionsEnMeta}, fr: {Body: ApiChatCompletionsFr, meta: ApiChatCompletionsFrMeta}},
  'api/anthropic-messages': {en: {Body: ApiAnthropicMessagesEn, meta: ApiAnthropicMessagesEnMeta}, fr: {Body: ApiAnthropicMessagesFr, meta: ApiAnthropicMessagesFrMeta}},
  'api/anthropic-models': {en: {Body: ApiAnthropicModelsEn, meta: ApiAnthropicModelsEnMeta}, fr: {Body: ApiAnthropicModelsFr, meta: ApiAnthropicModelsFrMeta}},
  'api/speech-stream': {en: {Body: ApiSpeechStreamEn, meta: ApiSpeechStreamEnMeta}, fr: {Body: ApiSpeechStreamFr, meta: ApiSpeechStreamFrMeta}},
};

export function isDocSlug(value: string): value is DocSlug {
  return (docSlugs as readonly string[]).includes(value);
}

/** The title of every page in a language, for the sidebar and the previous and next links. */
export function titlesOf(locale: Locale): Record<DocSlug, string> {
  return Object.fromEntries(docSlugs.map(slug => [slug, pages[slug][locale].meta.title])) as Record<DocSlug, string>;
}
