import { describe, expect, it } from 'vitest';
import { createAutoFields } from './auto-fields';

describe('createAutoFields', () => {
  const autoFields = createAutoFields();

  it('sets publishedAt on first publish', async () => {
    const now = Date.now();
    const data = { _status: 'published' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result.publishedAt).toBeDefined();
    const published = new Date(result.publishedAt).getTime();
    expect(published).toBeGreaterThanOrEqual(now - 1000);
    expect(published).toBeLessThanOrEqual(now + 1000);
  });

  it('does not overwrite existing publishedAt', async () => {
    const existing = '2026-01-01T00:00:00.000Z';
    const data = { _status: 'published', publishedAt: existing };
    const result = await autoFields({
      data,
      originalDoc: { publishedAt: existing },
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result.publishedAt).toBe(existing);
  });

  it('does not set publishedAt for drafts', async () => {
    const data = { _status: 'draft' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result.publishedAt).toBeUndefined();
  });

  it('calculates readingTime from body word count', async () => {
    const body = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: Array(476).fill('word').join(' ') },
            ],
          },
        ],
      },
    };
    const data = { body };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result.readingTime).toBe(2);
  });

  it('sets readingTime to 1 for short content', async () => {
    const body = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'Hello world' }],
          },
        ],
      },
    };
    const data = { body };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result.readingTime).toBe(1);
  });

  it('skips readingTime if no body field', async () => {
    const data = { title: 'No body' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result.readingTime).toBeUndefined();
  });

  it('auto-generates excerpt from body text when empty', async () => {
    const body = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'A'.repeat(200) }],
          },
        ],
      },
    };
    const data = { body, excerpt: '' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result.excerpt).toHaveLength(160);
  });

  it('does not overwrite existing excerpt', async () => {
    const body = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'Some body text here' }],
          },
        ],
      },
    };
    const data = { body, excerpt: 'Custom excerpt' };
    const result = await autoFields({
      data,
      originalDoc: {},
      req: {},
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result.excerpt).toBe('Custom excerpt');
  });
});
