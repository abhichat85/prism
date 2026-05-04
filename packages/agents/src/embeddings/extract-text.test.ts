import { describe, expect, it } from 'vitest';
import { extractTextFromLexical } from './extract-text';

describe('extractTextFromLexical', () => {
  it('returns empty string for null input', () => {
    expect(extractTextFromLexical(null)).toBe('');
  });

  it('extracts text from a single paragraph', () => {
    const state = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'Hello world' }],
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Hello world');
  });

  it('joins multiple paragraphs with double newlines', () => {
    const state = {
      root: {
        children: [
          { type: 'paragraph', children: [{ type: 'text', text: 'First' }] },
          { type: 'paragraph', children: [{ type: 'text', text: 'Second' }] },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('First\n\nSecond');
  });

  it('extracts heading text', () => {
    const state = {
      root: {
        children: [
          { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'Section Title' }] },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Section Title');
  });

  it('joins list items with newlines', () => {
    const state = {
      root: {
        children: [
          {
            type: 'list',
            children: [
              { type: 'listitem', children: [{ type: 'text', text: 'Item 1' }] },
              { type: 'listitem', children: [{ type: 'text', text: 'Item 2' }] },
            ],
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Item 1\nItem 2');
  });

  it('flattens nested formatted spans', () => {
    const state = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'Bold ', format: 1 },
              { type: 'text', text: 'and italic', format: 2 },
            ],
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Bold and italic');
  });

  it('extracts text from code blocks', () => {
    const state = {
      root: {
        children: [
          {
            type: 'block',
            fields: { blockType: 'code', code: 'const x = 1;' },
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toContain('const x = 1;');
  });

  it('skips upload (image) nodes', () => {
    const state = {
      root: {
        children: [
          { type: 'upload', value: { id: '1' } },
          { type: 'paragraph', children: [{ type: 'text', text: 'Caption' }] },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Caption');
  });

  it('handles links by extracting child text', () => {
    const state = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'Click ' },
              {
                type: 'link',
                children: [{ type: 'text', text: 'here' }],
              },
              { type: 'text', text: ' for more' },
            ],
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Click here for more');
  });

  it('handles deeply malformed input gracefully', () => {
    expect(extractTextFromLexical({ root: null })).toBe('');
    expect(extractTextFromLexical({ root: { children: null } })).toBe('');
    expect(extractTextFromLexical({})).toBe('');
  });
});
