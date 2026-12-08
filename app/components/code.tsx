import type {Model} from '../models';
import {modelLabel} from '../public-names';
import {ui} from '../i18n';
import {openaiBase, type Locale} from '../site';
import CopyButton from './copy-button';

/** A code box: a bar with the label and a Copy button, then the code. */
export function CodeBlock({code, label, locale}: {code: string; label?: string; locale: Locale}) {
  const m = ui[locale].model;
  return <figure className="codebox m-0">
    <div className="codebar"><span>{label ?? ''}</span><CopyButton text={code} label={m.copy} done={m.copied}/></div>
    <pre tabIndex={0}><code>{code}</code></pre>
  </figure>;
}

/** OpenCode's provider block for the gateway, with every language model the gateway lists now, and its limits. It has no `cost` field: the site shows prices in XAF only. */
export function openCodeConfig(models: Model[]): string {
  const entries = Object.fromEntries(models.filter(m => m.kind === 'text' && m.apiId).map(m => [m.apiId, {
    name: modelLabel(m, 'en'),
    ...(m.contextLength && m.maxOutputTokens ? {limit: {context: m.contextLength, output: m.maxOutputTokens}} : {}),
  }]));
  const first = models.find(m => m.kind === 'text' && m.apiId)?.apiId ?? 'deepseek-v4.1-flash';
  return JSON.stringify({
    $schema: 'https://opencode.ai/config.json',
    provider: {another: {npm: '@ai-sdk/openai', name: 'Another', options: {baseURL: openaiBase, apiKey: '{env:ANOTHER_TOKEN}'}, models: entries}},
    model: `another/${first}`,
  }, null, 2);
}

export function responsesCurl(model: string): string {
  return `curl ${openaiBase}/responses \\
  -H "Authorization: Bearer $ANOTHER_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"model": "${model}", "input": "Say hello in one short sentence."}'`;
}

export function speechCurl(model: string): string {
  return `curl ${openaiBase}/audio/speech \\
  -H "Authorization: Bearer $ANOTHER_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"model": "${model}", "input": "Hello from Another.", "response_format": "mp3"}' \\
  --output hello.mp3`;
}

export function transcriptionCurl(model: string): string {
  return `curl ${openaiBase}/audio/transcriptions \\
  -H "Authorization: Bearer $ANOTHER_TOKEN" \\
  -F model=${model} \\
  -F file=@note.wav`;
}
