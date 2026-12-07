import Decimal from 'decimal.js';
import type {Model} from '../models';
import {openaiBase} from '../site';

export function CodeBlock({code, label}: {code: string; label?: string}) {
  return <figure className="my-5">
    {label && <figcaption className="mb-2 font-mono text-[.78rem] font-bold text-[#617062] dark:text-[#b5c0b2]">{label}</figcaption>}
    <pre className="max-w-full overflow-x-auto rounded-2xl bg-[#111710] p-5 text-[.86rem] leading-[1.6] text-[#e3ecdf]"><code>{code}</code></pre>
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

const per = (perToken: string) => new Decimal(perToken).times(1_000_000).toSignificantDigits(4).toNumber();

export function responsesCurl(model: string): string {
  return `curl ${openaiBase}/responses \\
  -H "Authorization: Bearer $ANOTHER_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"model": "${model}", "input": "Say hello in one short sentence."}'`;
}

export function transcriptionCurl(model: string): string {
  return `curl ${openaiBase}/audio/transcriptions \\
  -H "Authorization: Bearer $ANOTHER_TOKEN" \\
  -F model=${model} \\
  -F file=@note.wav`;
}
