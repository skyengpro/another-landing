export const defaultOrigin = 'https://downloads.another.camer.digital';

// The origin is `https://host[:port]` and nothing else: the links this route returns start with it, and a bad value falls
// back to the default rather than to a link the visitor could be sent to.
export function origin(): string {
  const value = process.env.DOWNLOADS_ORIGIN?.trim();
  if (!value) return defaultOrigin;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.origin === value.replace(/\/$/, '') ? url.origin : defaultOrigin;
  } catch {
    return defaultOrigin;
  }
}
