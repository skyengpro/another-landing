// The site's sections and their pages: one list, read by the header, the footer, the sitemap and each section's routes.
// Agreed between the pages that use it; change it in one commit with every page it names.
export const docSlugs = [
  'quickstart', 'authentication', 'errors', 'rate-limits', 'streaming',
  'api/responses', 'api/models', 'api/audio-transcriptions', 'api/audio-speech', 'api/chat-completions',
  'api/anthropic-messages', 'api/anthropic-models', 'api/speech-stream',
] as const;
export const resourceSlugs = ['branding', 'assets', 'privacy', 'security', 'delete-account'] as const;
export type DocSlug = typeof docSlugs[number];
export type ResourceSlug = typeof resourceSlugs[number];
