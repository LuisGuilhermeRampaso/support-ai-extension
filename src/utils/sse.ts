/**
 * Yields the data of each server-sent event in the stream.
 *
 * The network can cut the stream anywhere, even in the middle of a line or of an
 * accented character, so an incomplete line waits in the buffer for the next piece.
 */
export async function* readServerSentEvents(
  stream: ReadableStream<Uint8Array>
): AsyncGenerator<string> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = done ? '' : (lines.pop() ?? '');

      for (const line of lines) {
        if (line.startsWith('data:')) yield line.slice('data:'.length).trim();
      }

      if (done) return;
    }
  } finally {
    // Also runs when the caller stops early, for example at [DONE].
    await reader.cancel().catch(() => undefined);
  }
}
