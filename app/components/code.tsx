import Decimal from 'decimal.js';
import type {Model} from '../models';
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

/** OpenCode's provider block for the gateway, with every language model the gateway lists now, and its limits. */
export function openCodeConfig(models: Model[]): string {
  const entries = Object.fromEntries(models.filter(m => m.kind === 'text').map(m => [m.id, {
    name: m.name,
    ...(m.contextLength && m.maxOutputTokens ? {limit: {context: m.contextLength, output: m.maxOutputTokens}} : {}),
    ...(m.pricing ? {cost: {input: per(m.pricing.input), output: per(m.pricing.output), cache_read: per(m.pricing.cachedInput)}} : {}),
  }]));
  const first = models.find(m => m.kind === 'text')?.id ?? 'deepseek-v4.1-flash';
  return JSON.stringify({
    $schema: 'https://opencode.ai/config.json',
    provider: {another: {npm: '@ai-sdk/openai', name: 'Another', options: {baseURL: openaiBase, apiKey: '{env:ANOTHER_TOKEN}'}, models: entries}},
    model: `another/${first}`,
  }, null, 2);
}

// OpenCode's `cost` field is in USD, so this block stays in USD although the site shows XAF first. Do not convert it.
const per = (perToken: string) => new Decimal(perToken).times(1_000_000).toSignificantDigits(4).toNumber();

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
