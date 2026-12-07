import {anthropicBase, apiOrigin, idpOrigin, openaiBase} from '@/app/site';

// The code samples of the documentation pages, shared by the English and French pages: code, JSON and field names do not
// change with the language. The addresses come from app/site.ts, so they follow the site's settings. Values that only the
// server knows (a code, a token) are marked as such; a JSON sample that is not valid JSON says why on its page.

const json = (value: unknown) => JSON.stringify(value, null, 2);
const sse = (events: [string, unknown][]) => events.map(([name, data]) => `event: ${name}\ndata: ${JSON.stringify(data)}`).join('\n\n') + '\n';
const data = (chunks: unknown[]) => chunks.map(chunk => `data: ${JSON.stringify(chunk)}`).join('\n\n') + '\n\ndata: [DONE]\n';

const auth = '-H "Authorization: Bearer $ANOTHER_TOKEN"';
const responseId = 'resp_5b0f7c1a9d3e4f2b8a6c0d1e2f3a4b5c';
const stem = responseId.replace('resp_', '');
const billing = '3f6c2a1e-8d4b-4c7a-9e51-0b2d7a6f4c18';
const created = 1796601234;

// A whole Responses object, as the gateway renders it for a model it translates (the echoed settings are the request's, or OpenAI's defaults).
const envelope = (status: string, output: unknown[], usage: unknown = null) => ({
  id: responseId, object: 'response', created_at: created, model: 'deepseek-v4.1-flash', status, error: null, incomplete_details: null,
  output, usage,
  background: false, instructions: null, max_output_tokens: 256, max_tool_calls: null, metadata: {}, parallel_tool_calls: true,
  previous_response_id: null, reasoning: {effort: 'low', summary: null}, service_tier: null, store: true, temperature: null,
  text: {format: {type: 'text'}}, tool_choice: 'auto', tools: [], top_p: null, truncation: 'disabled',
});
const usage = {input_tokens: 14, output_tokens: 62, total_tokens: 76, input_tokens_details: {cached_tokens: 0}, output_tokens_details: {reasoning_tokens: 41}, billing_id: billing};
const message = (status: string, text: string, index = 2) => ({id: `msg_${stem}_${index}`, type: 'message', status, role: 'assistant', content: status === 'completed' ? [{type: 'output_text', text, annotations: []}] : []});
const reasoning = {id: `rs_${stem}_1`, type: 'reasoning', summary: [{type: 'summary_text', text: 'A short greeting is enough.'}]};

type Sample = {label: string; code: string};

export const samples = {
  // ---- sign in ---------------------------------------------------------------------------------------------------------
  'device-start': {label: 'curl', code: `curl -s ${idpOrigin}/device_authorization \\
  -d client_id=another-tools \\
  -d scope=offline_access`},
  'device-start-response': {label: 'JSON, 200', code: json({
    device_code: 'kT3x…(opaque, keep it secret)',
    user_code: 'ABCD-1234',
    verification_uri: `${idpOrigin}/device`,
    verification_uri_complete: `${idpOrigin}/device?user_code=ABCD-1234`,
    expires_in: 600,
    interval: 5,
  })},
  'device-poll': {label: 'curl', code: `curl -s ${idpOrigin}/token \\
  -d grant_type=urn:ietf:params:oauth:grant-type:device_code \\
  -d client_id=another-tools \\
  -d device_code="$DEVICE_CODE"`},
  'device-pending': {label: 'JSON, 400', code: json({error: 'authorization_pending'})},
  'token-response': {label: 'JSON, 200', code: json({
    access_token: 'eyJ…(a signed token, 5 minutes)',
    token_type: 'Bearer',
    expires_in: 300,
    refresh_token: '…(opaque, keep it secret)',
  })},
  'refresh': {label: 'curl', code: `curl -s ${idpOrigin}/token \\
  -d grant_type=refresh_token \\
  -d client_id=another-tools \\
  -d refresh_token="$REFRESH_TOKEN"`},
  'refresh-spent': {label: 'JSON, 400', code: json({error: 'invalid_grant'})},
  'quickstart-signin': {label: 'sh', code: `# 1. Ask for a code, then open the link it prints and approve.
DEVICE="$(curl -s ${idpOrigin}/device_authorization -d client_id=another-tools -d scope=offline_access)"
echo "$DEVICE" | jq -r .verification_uri_complete

# 2. After you approved, collect the tokens. Keep them in this shell only.
TOKENS="$(curl -s ${idpOrigin}/token \\
  -d grant_type=urn:ietf:params:oauth:grant-type:device_code \\
  -d client_id=another-tools \\
  -d device_code="$(echo "$DEVICE" | jq -r .device_code)")"
export ANOTHER_TOKEN="$(echo "$TOKENS" | jq -r .access_token)"`},
  'discovery': {label: 'curl', code: `curl -s ${idpOrigin}/.well-known/openid-configuration`},

  // ---- first calls -------------------------------------------------------------------------------------------------------
  'models-curl': {label: 'curl', code: `curl -s ${openaiBase}/models`},
  'model-curl': {label: 'curl', code: `curl -s ${openaiBase}/models/deepseek-v4.1-flash`},
  'responses-curl': {label: 'curl', code: `curl -s ${openaiBase}/responses \\
  ${auth} \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "deepseek-v4.1-flash",
    "input": "Say hello in one sentence."
  }'`},
  'responses-stream-curl': {label: 'curl', code: `curl -N ${openaiBase}/responses \\
  ${auth} \\
  -H "Content-Type: application/json" \\
  -d '{"model": "deepseek-v4.1-flash", "input": "Count to five.", "stream": true}'`},
  'python-openai': {label: 'Python, openai', code: `import os
from openai import OpenAI

client = OpenAI(base_url="${openaiBase}", api_key=os.environ["ANOTHER_TOKEN"])
response = client.responses.create(model="deepseek-v4.1-flash", input="Say hello in one sentence.")
print(response.output_text)`},

  // ---- POST /responses -------------------------------------------------------------------------------------------------------
  'responses-body': {label: 'JSON, request body', code: json({
    model: 'deepseek-v4.1-flash',
    input: 'Say hello in one sentence.',
    reasoning: {effort: 'low'},
    max_output_tokens: 256,
  })},
  'responses-response': {label: 'JSON, 200', code: json(envelope('completed', [reasoning, message('completed', 'Hello! It is nice to meet you.')], usage))},
  'responses-stream': {label: 'text/event-stream, 200 (the response objects are shortened)', code: sse([
    ['response.created', {type: 'response.created', sequence_number: 0, response: {id: responseId, object: 'response', created_at: created, model: 'deepseek-v4.1-flash', status: 'in_progress', output: [], usage: null}}],
    ['response.in_progress', {type: 'response.in_progress', sequence_number: 1, response: {id: responseId, object: 'response', status: 'in_progress', output: [], usage: null}}],
    ['response.output_item.added', {type: 'response.output_item.added', sequence_number: 2, output_index: 0, item: message('in_progress', '', 1)}],
    ['response.content_part.added', {type: 'response.content_part.added', sequence_number: 3, item_id: `msg_${stem}_1`, output_index: 0, content_index: 0, part: {type: 'output_text', text: '', annotations: []}}],
    ['response.output_text.delta', {type: 'response.output_text.delta', sequence_number: 4, item_id: `msg_${stem}_1`, output_index: 0, content_index: 0, delta: 'Hello! '}],
    ['response.output_text.delta', {type: 'response.output_text.delta', sequence_number: 5, item_id: `msg_${stem}_1`, output_index: 0, content_index: 0, delta: 'It is nice to meet you.'}],
    ['response.output_text.done', {type: 'response.output_text.done', sequence_number: 6, item_id: `msg_${stem}_1`, output_index: 0, content_index: 0, text: 'Hello! It is nice to meet you.'}],
    ['response.content_part.done', {type: 'response.content_part.done', sequence_number: 7, item_id: `msg_${stem}_1`, output_index: 0, content_index: 0, part: {type: 'output_text', text: 'Hello! It is nice to meet you.', annotations: []}}],
    ['response.output_item.done', {type: 'response.output_item.done', sequence_number: 8, output_index: 0, item: message('completed', 'Hello! It is nice to meet you.', 1)}],
    ['response.completed', {type: 'response.completed', sequence_number: 9, response: {id: responseId, object: 'response', status: 'completed', output: ['…'], usage}}],
  ])},
  'responses-tools-body': {label: 'JSON, request body', code: json({
    model: 'deepseek-v4.1-flash',
    input: 'What is the weather in Douala?',
    tools: [{type: 'function', name: 'get_weather', description: 'Current weather for a city.', parameters: {type: 'object', properties: {city: {type: 'string'}}, required: ['city']}, strict: false}],
    tool_choice: 'auto',
  })},
  'responses-tools-output': {label: 'JSON, the output item', code: json({
    id: `fc_${stem}_1`, type: 'function_call', status: 'completed', call_id: 'call_1', name: 'get_weather', arguments: '{"city":"Douala"}',
  })},
  'responses-tools-next': {label: 'JSON, the next request', code: json({
    model: 'deepseek-v4.1-flash',
    previous_response_id: responseId,
    input: [{type: 'function_call_output', call_id: 'call_1', output: '{"temperature_c": 29, "sky": "cloudy"}'}],
  })},
  'responses-image-body': {label: 'JSON, an image in the input', code: json({
    model: 'qwen3-vl-2b-thinking',
    input: [{role: 'user', content: [
      {type: 'input_text', text: 'What is in this picture?'},
      {type: 'input_image', image_url: 'data:image/png;base64,iVBORw0KGgo…'},
    ]}],
  })},

  // ---- GET /models ---------------------------------------------------------------------------------------------------------------
  'models-response': {label: 'JSON, 200 (one entry; the three prices are left out here)', code: json({
    object: 'list',
    data: [{
      id: 'deepseek-v4.1-flash',
      object: 'model',
      created: 1789006678,
      owned_by: 'Another',
      canonical_slug: 'deepseek-v4.1-flash',
      hugging_face_id: 'deepseek-ai/DeepSeek-V4.1-Flash',
      name: 'DeepSeek V4.1 Flash',
      description: 'DeepSeek V4.1 Flash, a model with a 1M-token context, served by DeepInfra.',
      context_length: 1000000,
      architecture: {modality: 'text+file->text', input_modalities: ['text', 'file'], output_modalities: ['text'], tokenizer: 'DeepSeek', instruct_type: null},
      pricing: {prompt: '…', completion: '…', input_cache_read: '…'},
      top_provider: {context_length: 1000000, max_completion_tokens: 131072, is_moderated: false},
      per_request_limits: null,
      supported_parameters: ['tools', 'tool_choice', 'temperature', 'top_p', 'top_k', 'max_output_tokens', 'stop', 'frequency_penalty', 'presence_penalty', 'seed', 'text', 'reasoning'],
      default_parameters: {},
      reasoning: {mandatory: false, default_enabled: true, supported_efforts: ['none', 'low', 'high', 'max'], default_effort: 'high'},
      expiration_date: null,
      knowledge_cutoff: null,
      is_open_weight: true,
      supported_voices: null,
    }],
  })},
  'model-not-found': {label: 'JSON, 404', code: json({error: {message: 'The model `nope` does not exist or you do not have access to it.', type: 'invalid_request_error', param: 'model', code: 'model_not_found'}})},

  // ---- POST /audio/transcriptions -----------------------------------------------------------------------------------------------
  'transcribe-curl': {label: 'curl', code: `curl -s ${openaiBase}/audio/transcriptions \\
  ${auth} \\
  -F model=whisper-large-v3-turbo \\
  -F language=fr \\
  -F file=@speech.wav`},
  'transcribe-json': {label: 'JSON, 200', code: json({text: 'Bonjour, ceci est un essai.', usage: {type: 'duration', seconds: 4, billing_id: billing}})},
  'transcribe-verbose-curl': {label: 'curl', code: `curl -s ${openaiBase}/audio/transcriptions \\
  ${auth} \\
  -F model=whisper-large-v3-turbo \\
  -F response_format=verbose_json \\
  -F file=@speech.wav`},
  'transcribe-verbose': {label: 'JSON, 200', code: json({
    task: 'transcribe', language: 'fr', duration: 3.52, text: 'Bonjour, ceci est un essai.',
    segments: [{id: 0, start: 0, end: 3.4, text: 'Bonjour, ceci est un essai.'}],
    usage: {type: 'duration', seconds: 4, billing_id: billing},
  })},
  'transcribe-error': {label: 'JSON, 413', code: json({error: {message: 'The audio is longer than the 120 seconds this gateway accepts in one request.', type: 'invalid_request_error', param: 'file', code: 'audio_too_long'}})},

  // ---- POST /audio/speech --------------------------------------------------------------------------------------------------------
  'speech-curl': {label: 'curl', code: `curl -s ${openaiBase}/audio/speech \\
  ${auth} \\
  -H "Content-Type: application/json" \\
  -d '{"model": "kokoro-82m", "input": "Hello from Another.", "response_format": "mp3"}' \\
  --output hello.mp3`},
  'speech-body': {label: 'JSON, request body', code: json({model: 'kokoro-82m', input: 'Hello from Another.', response_format: 'mp3', speed: 1})},
  'speech-headers': {label: 'Headers of the answer, 200', code: `content-type: audio/mpeg
x-billing-id: ${billing}`},
  'speech-error': {label: 'JSON, 400', code: json({error: {message: 'The input is longer than the 4096 characters this gateway accepts in one request.', type: 'invalid_request_error', param: 'input', code: 'input_too_long'}})},

  // ---- POST /chat/completions (deprecated) -------------------------------------------------------------------------------------------
  'chat-headers': {label: 'Headers of every answer', code: `Deprecation: @1796342400
Link: </openai/v1/responses>; rel="successor-version"`},
  'chat-body': {label: 'JSON, request body', code: json({
    model: 'deepseek-v4.1-flash',
    messages: [{role: 'system', content: 'Answer in one sentence.'}, {role: 'user', content: 'Say hello.'}],
    max_completion_tokens: 256,
    reasoning_effort: 'low',
  })},
  'chat-migrated': {label: 'The same call on Responses', code: json({
    model: 'deepseek-v4.1-flash',
    instructions: 'Answer in one sentence.',
    input: 'Say hello.',
    max_output_tokens: 256,
    reasoning: {effort: 'low'},
  })},
  'chat-response': {label: 'JSON, 200', code: json({
    id: 'chatcmpl-0b5e8c4a7d1f4e39a2c6b8d0e1f2a3b4', object: 'chat.completion', created: created, model: 'deepseek-v4.1-flash',
    choices: [{index: 0, finish_reason: 'stop', logprobs: null, message: {role: 'assistant', refusal: null, content: 'Hello! It is nice to meet you.', reasoning_content: 'A short greeting is enough.'}}],
    usage: {prompt_tokens: 22, completion_tokens: 62, total_tokens: 84, prompt_tokens_details: {cached_tokens: 0}, completion_tokens_details: {reasoning_tokens: 41}, billing_id: billing},
  })},
  'chat-stream': {label: 'text/event-stream, 200 (stream_options.include_usage is true)', code: data([
    {id: 'chatcmpl-0b5e8c4a7d1f4e39a2c6b8d0e1f2a3b4', object: 'chat.completion.chunk', created, model: 'deepseek-v4.1-flash', choices: [{index: 0, delta: {role: 'assistant', content: ''}, finish_reason: null}], usage: null},
    {id: 'chatcmpl-0b5e8c4a7d1f4e39a2c6b8d0e1f2a3b4', object: 'chat.completion.chunk', created, model: 'deepseek-v4.1-flash', choices: [{index: 0, delta: {content: 'Hello!'}, finish_reason: null}], usage: null},
    {id: 'chatcmpl-0b5e8c4a7d1f4e39a2c6b8d0e1f2a3b4', object: 'chat.completion.chunk', created, model: 'deepseek-v4.1-flash', choices: [{index: 0, delta: {}, finish_reason: 'stop'}], usage: null},
    {id: 'chatcmpl-0b5e8c4a7d1f4e39a2c6b8d0e1f2a3b4', object: 'chat.completion.chunk', created, model: 'deepseek-v4.1-flash', choices: [], usage: {prompt_tokens: 22, completion_tokens: 62, total_tokens: 84, prompt_tokens_details: {cached_tokens: 0}, billing_id: billing}},
  ])},
  'chat-curl': {label: 'curl', code: `curl -s ${openaiBase}/chat/completions \\
  ${auth} \\
  -H "Content-Type: application/json" \\
  -d '{"model": "deepseek-v4.1-flash", "messages": [{"role": "user", "content": "Say hello."}]}'`},

  // ---- POST /anthropic/v1/messages -----------------------------------------------------------------------------------------------
  'messages-curl': {label: 'curl', code: `curl -s ${anthropicBase}/messages \\
  ${auth} \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "deepseek-v4.1-flash",
    "max_tokens": 256,
    "messages": [{"role": "user", "content": "Say hello in one sentence."}]
  }'`},
  'messages-body': {label: 'JSON, request body', code: json({
    model: 'deepseek-v4.1-flash',
    max_tokens: 256,
    system: 'Answer in one sentence.',
    messages: [{role: 'user', content: 'Say hello.'}],
    temperature: 0.7,
    output_config: {effort: 'low'},
  })},
  'messages-response': {label: 'JSON, 200', code: json({
    id: 'msg_9c1e5b7a3f2d4e6a8b0c1d2e3f4a5b6c', type: 'message', role: 'assistant', model: 'deepseek-v4.1-flash',
    content: [{type: 'text', text: 'Hello! It is nice to meet you.'}],
    stop_reason: 'end_turn', stop_sequence: null,
    usage: {input_tokens: 14, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, output_tokens: 62, billing_id: billing},
  })},
  'messages-stream': {label: 'text/event-stream, 200', code: sse([
    ['message_start', {type: 'message_start', message: {id: 'msg_9c1e5b7a3f2d4e6a8b0c1d2e3f4a5b6c', type: 'message', role: 'assistant', content: [], model: 'deepseek-v4.1-flash', stop_reason: null, stop_sequence: null, usage: {input_tokens: 0, output_tokens: 0}}}],
    ['ping', {type: 'ping'}],
    ['content_block_start', {type: 'content_block_start', index: 0, content_block: {type: 'text', text: ''}}],
    ['content_block_delta', {type: 'content_block_delta', index: 0, delta: {type: 'text_delta', text: 'Hello! It is nice to meet you.'}}],
    ['content_block_stop', {type: 'content_block_stop', index: 0}],
    ['message_delta', {type: 'message_delta', delta: {stop_reason: 'end_turn', stop_sequence: null}, usage: {input_tokens: 14, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, output_tokens: 62, billing_id: billing}}],
    ['message_stop', {type: 'message_stop'}],
  ])},
  'messages-error': {label: 'JSON, 402', code: json({type: 'error', error: {type: 'billing_error', message: 'The account’s balance is spent. Add credit to continue.', details: {error_code: 'budget_exhausted'}}})},
  'python-anthropic': {label: 'Python, anthropic', code: `import os
from anthropic import Anthropic

client = Anthropic(base_url="${apiOrigin}/anthropic", auth_token=os.environ["ANOTHER_TOKEN"])
message = client.messages.create(model="deepseek-v4.1-flash", max_tokens=256,
                                 messages=[{"role": "user", "content": "Say hello in one sentence."}])
print(message.content[0].text)`},

  // ---- GET /anthropic/v1/models --------------------------------------------------------------------------------------------------
  'anthropic-models-curl': {label: 'curl', code: `curl -s "${anthropicBase}/models?limit=2"`},
  'anthropic-models-response': {label: 'JSON, 200', code: json({
    data: [
      {allowed_fallback_models: [], capabilities: null, created_at: '2026-09-10T02:17:58Z', deprecated_at: null, display_name: 'DeepSeek V4.1 Flash', id: 'deepseek-v4.1-flash', lifecycle: 'active', line: null, max_input_tokens: 1000000, max_tokens: 131072, retires_at: null, type: 'model'},
      {allowed_fallback_models: [], capabilities: null, created_at: '2025-10-19T14:44:12Z', deprecated_at: null, display_name: 'Qwen3 VL 2B Thinking', id: 'qwen3-vl-2b-thinking', lifecycle: 'active', line: null, max_input_tokens: 65536, max_tokens: 32768, retires_at: null, type: 'model'},
    ],
    first_id: 'deepseek-v4.1-flash',
    has_more: true,
    last_id: 'qwen3-vl-2b-thinking',
  })},

  // ---- errors and limits ---------------------------------------------------------------------------------------------------------
  'error-openai': {label: 'JSON, 402 on /openai/v1', code: json({error: {message: 'The account’s balance is spent. Add credit to continue.', type: 'insufficient_quota', param: null, code: 'budget_exhausted'}})},
  'error-edge': {label: 'JSON, 401 or 429', code: json({error: 'unauthorized'})},
  'error-effort': {label: 'JSON, 400', code: json({error: {message: 'The model `deepseek-v4.1-flash` does not take `reasoning.effort` = `medium`. It takes: none, low, high, max.', type: 'invalid_request_error', param: 'reasoning.effort', code: 'reasoning_effort_not_supported'}})},
  'error-stream-responses': {label: 'text/event-stream, the last event', code: sse([
    ['response.failed', {type: 'response.failed', sequence_number: 6, response: {id: responseId, object: 'response', status: 'failed', error: {code: 'server_error', message: 'The provider failed the call.'}, output: ['…'], usage: null}}],
  ])},
  'error-stream-messages': {label: 'text/event-stream, the last event', code: sse([['error', {type: 'error', error: {type: 'api_error', message: 'The provider failed the call.'}}]])},
  'retry': {label: 'sh', code: `# Wait as long as Retry-After says, then try again (at most 5 times).
for attempt in 1 2 3 4 5; do
  status=$(curl -s -o answer.json -D headers.txt -w '%{http_code}' ${openaiBase}/responses \\
    ${auth} -H "Content-Type: application/json" -d @request.json)
  [ "$status" != 429 ] && break
  sleep "$(awk 'tolower($1) == "retry-after:" {print $2 + 0}' headers.txt)"
done`},

  // ---- the live speech session ---------------------------------------------------------------------------------------------------
  'speech-start': {label: 'CBOR diagnostic notation, client to server', code: `{0: 1, 1: "pcm16", 2: 16000, 3: 1, 4: "fr", 5: "whisper-large-v3-turbo"}   / start /
{0: 2, 1: 0, 2: h'…'}                                                       / audio, seq 0 /
{0: 3}                                                                      / stop /`},
  'speech-answer': {label: 'CBOR diagnostic notation, server to client', code: `{0: 16, 1: 120}                                  / ready, max_secs /
{0: 17, 1: 0, 2: "Bonjour"}                       / partial, segment 0 /
{0: 18, 1: 0, 2: "Bonjour, ceci est un essai."}   / final, segment 0 /
{0: 19, 1: 4, 2: "${billing}"}                    / done, billed_secs, billing_id /`},
} satisfies Record<string, Sample>;

export type SampleId = keyof typeof samples;
