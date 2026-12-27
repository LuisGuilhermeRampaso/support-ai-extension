import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { generateResponse } from '../src/utils/openai';

const WORDS = ['Olá', ', ', 'o relatório ', 'foi ', 'corrigido', '.'];
const FULL_TEXT = 'Olá, o relatório foi corrigido.';

const event = (content: string) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;
const BODY = WORDS.map(event).join('') + 'data: [DONE]\n\n';

/** Answers fetch with the body cut into pieces of `size` bytes, as a network could do. */
function respondInPieces(body: string, size: number) {
  const bytes = new TextEncoder().encode(body);
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (let i = 0; i < bytes.length; i += size) controller.enqueue(bytes.slice(i, i + size));
      controller.close();
    },
  });
  vi.stubGlobal('fetch', async () => new Response(stream));
}

async function generate() {
  const onChunk = vi.fn();
  const onDone = vi.fn();
  const onError = vi.fn();
  await generateResponse('conversation', 'direct', undefined, { onChunk, onDone, onError });
  return { streamed: onChunk.mock.calls.map(([text]) => text).join(''), onDone, onError };
}

beforeEach(() => {
  const profile = { apiKey: 'test-key', plan: 'pro' };
  vi.stubGlobal('chrome', {
    storage: { local: { get: async () => ({ supportai_profile: profile }) } },
  });
});

afterEach(() => vi.unstubAllGlobals());

describe('generateResponse', () => {
  it.each([1, 7, 60, 120, 10_000])('keeps the whole text when it arrives in pieces of %i bytes', async (size) => {
    respondInPieces(BODY, size);

    const { streamed, onDone, onError } = await generate();

    expect(streamed).toBe(FULL_TEXT);
    expect(onDone).toHaveBeenCalledExactlyOnceWith(FULL_TEXT, expect.any(Number));
    expect(onError).not.toHaveBeenCalled();
  });

  it('keeps the last event when the stream ends without [DONE] or a line break', async () => {
    respondInPieces(WORDS.map(event).join('').trimEnd(), 50);

    const { streamed, onDone } = await generate();

    expect(streamed).toBe(FULL_TEXT);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('reports the message sent by the API when the request fails', async () => {
    vi.stubGlobal('fetch', async () =>
      new Response(JSON.stringify({ error: { message: 'Invalid key' } }), { status: 401 })
    );

    const { onDone, onError } = await generate();

    expect(onError).toHaveBeenCalledExactlyOnceWith('Invalid key');
    expect(onDone).not.toHaveBeenCalled();
  });
});
