/**
 * Split text into overlapping chunks for embedding.
 * Uses a simple token approximation (1 token ≈ 4 chars for English).
 */

const CHARS_PER_TOKEN = 4;

export interface ChunkOptions {
  maxTokens?: number; // default 512
  overlapTokens?: number; // default 128
}

export interface Chunk {
  text: string;
  index: number;
}

export function chunkText(text: string, options?: ChunkOptions): Chunk[] {
  const maxTokens = options?.maxTokens ?? 512;
  const overlapTokens = options?.overlapTokens ?? 128;

  const maxChars = maxTokens * CHARS_PER_TOKEN;
  const overlapChars = overlapTokens * CHARS_PER_TOKEN;
  const stepChars = maxChars - overlapChars;

  if (text.length <= maxChars) {
    return [{ text, index: 0 }];
  }

  const chunks: Chunk[] = [];
  let start = 0;
  let index = 0;

  while (start < text.length) {
    const end = Math.min(start + maxChars, text.length);
    let chunk = text.slice(start, end);

    // Try to break at a sentence or paragraph boundary
    if (end < text.length) {
      const lastBreak = findLastBreakPoint(chunk);
      if (lastBreak > stepChars * 0.5) {
        chunk = chunk.slice(0, lastBreak);
      }
    }

    chunks.push({ text: chunk.trim(), index });
    start += chunk.length - overlapChars;
    if (start <= chunks[chunks.length - 1]!.text.length - overlapChars && chunks.length > 1) {
      start = chunks[chunks.length - 1]!.text.length + (index * stepChars);
    }
    start = Math.max(start, (index + 1) * stepChars);
    index++;
  }

  return chunks;
}

function findLastBreakPoint(text: string): number {
  // Prefer paragraph breaks, then sentence ends, then word boundaries
  const paragraphBreak = text.lastIndexOf('\n\n');
  if (paragraphBreak > text.length * 0.5) return paragraphBreak;

  const sentenceEnd = Math.max(
    text.lastIndexOf('. '),
    text.lastIndexOf('! '),
    text.lastIndexOf('? '),
  );
  if (sentenceEnd > text.length * 0.5) return sentenceEnd + 2;

  const wordBreak = text.lastIndexOf(' ');
  if (wordBreak > text.length * 0.5) return wordBreak;

  return text.length;
}
