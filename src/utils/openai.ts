import { buildSystemPrompt, buildUserPrompt } from './prompts';
import { readServerSentEvents } from './sse';
import type { Tone, GenerateResponse } from './types';
import { getProfile } from './storage';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

interface OpenAIStreamCallbacks {
  onChunk: (text: string) => void;
  onDone: (fullText: string, tokens: number) => void;
  onError: (error: string) => void;
}

export async function generateResponse(
  input: string,
  tone: Tone,
  context: string | undefined,
  callbacks: OpenAIStreamCallbacks
): Promise<void> {
  const profile = await getProfile();

  const apiKey = profile.apiKey;
  if (!apiKey) {
    callbacks.onError('API Key não configurada. Vá em Configurações para adicionar sua chave.');
    return;
  }

  const model = profile.plan === 'pro' ? 'gpt-4o' : 'gpt-4o-mini';

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: buildSystemPrompt(tone) },
          { role: 'user', content: buildUserPrompt(input, context) },
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const errorMsg =
        errorData?.error?.message || `Erro na API: ${response.status} ${response.statusText}`;
      callbacks.onError(errorMsg);
      return;
    }

    if (!response.body) {
      callbacks.onError('Falha ao iniciar streaming da resposta.');
      return;
    }

    let fullText = '';
    let totalTokens = 0;

    for await (const data of readServerSentEvents(response.body)) {
      if (data === '[DONE]') break;

      try {
        const json = JSON.parse(data);
        const delta = json.choices?.[0]?.delta?.content;

        if (json.usage) {
          totalTokens = json.usage.total_tokens || 0;
        }

        if (delta) {
          fullText += delta;
          callbacks.onChunk(delta);
        }
      } catch {
        // Skip malformed JSON events
      }
    }

    callbacks.onDone(fullText, totalTokens);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    callbacks.onError(`Falha na conexão: ${message}`);
  }
}

// Non-streaming version for simpler use cases
export async function generateResponseSync(
  input: string,
  tone: Tone,
  context?: string
): Promise<GenerateResponse> {
  const profile = await getProfile();

  const apiKey = profile.apiKey;
  if (!apiKey) {
    throw new Error('API Key não configurada.');
  }

  const model = profile.plan === 'pro' ? 'gpt-4o' : 'gpt-4o-mini';

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: buildSystemPrompt(tone) },
        { role: 'user', content: buildUserPrompt(input, context) },
      ],
      temperature: 0.7,
      max_tokens: 2048,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.error?.message || `API Error: ${response.status}`);
  }

  const data = await response.json();

  return {
    output: data.choices[0].message.content,
    model,
    tokens: data.usage?.total_tokens || 0,
    finishReason: data.choices[0].finish_reason,
  };
}
