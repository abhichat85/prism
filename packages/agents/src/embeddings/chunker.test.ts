import { describe, expect, it } from 'vitest';
import { chunkText } from './chunker';

describe('chunkText', () => {
  it('returns single chunk for short text', () => {
    const chunks = chunkText('Hello world');
    expect(chunks).toHaveLength(1);
    expect(chunks[0]!.text).toBe('Hello world');
    expect(chunks[0]!.index).toBe(0);
  });

  it('returns single chunk for text at exactly maxTokens', () => {
    const text = 'A'.repeat(512 * 4); // exactly 512 tokens
    const chunks = chunkText(text);
    expect(chunks).toHaveLength(1);
  });

  it('splits long text into multiple chunks', () => {
    const text = 'This is a sentence. '.repeat(200); // ~4000 chars
    const chunks = chunkText(text);
    expect(chunks.length).toBeGreaterThan(1);
  });

  it('chunks have sequential indices', () => {
    const text = 'Word '.repeat(1000);
    const chunks = chunkText(text);
    for (let i = 0; i < chunks.length; i++) {
      expect(chunks[i]!.index).toBe(i);
    }
  });

  it('no chunk exceeds maxTokens in chars', () => {
    const text = 'Hello world. '.repeat(500);
    const chunks = chunkText(text, { maxTokens: 256 });
    for (const chunk of chunks) {
      expect(chunk.text.length).toBeLessThanOrEqual(256 * 4 + 50); // small tolerance for break-finding
    }
  });

  it('respects custom options', () => {
    const text = 'X'.repeat(5000);
    const chunks = chunkText(text, { maxTokens: 100, overlapTokens: 20 });
    expect(chunks.length).toBeGreaterThan(1);
  });

  it('handles text with paragraph breaks', () => {
    const paragraph = 'A'.repeat(400) + '\n\n' + 'B'.repeat(400) + '\n\n' + 'C'.repeat(400);
    const chunks = chunkText(paragraph, { maxTokens: 300, overlapTokens: 50 });
    expect(chunks.length).toBeGreaterThan(1);
  });
});
