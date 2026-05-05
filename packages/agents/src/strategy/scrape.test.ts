import { afterEach, describe, expect, it, vi } from 'vitest';
import { scrapeCompetitorUrl } from './scrape';

const fetchMock = vi.fn();
global.fetch = fetchMock as unknown as typeof fetch;

afterEach(() => {
  fetchMock.mockReset();
});

describe('scrapeCompetitorUrl', () => {
  it('extracts title, h1, and first paragraph', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      text: () =>
        Promise.resolve(`
        <html><head><title>Top 10 AI Tools</title></head>
        <body><h1>Top 10 AI Tools for 2026</h1>
        <p>The market for AI tools is booming.</p>
        <p>Second paragraph.</p>
        </body></html>
      `),
    } as never);

    const result = await scrapeCompetitorUrl('https://competitor.com/post');
    expect(result).toEqual({
      url: 'https://competitor.com/post',
      title: 'Top 10 AI Tools',
      h1: 'Top 10 AI Tools for 2026',
      firstParagraph: 'The market for AI tools is booming.',
    });
  });

  it('returns null when the fetch fails', async () => {
    fetchMock.mockRejectedValue(new Error('network error'));
    const result = await scrapeCompetitorUrl('https://competitor.com/x');
    expect(result).toBeNull();
  });

  it('returns null on non-OK response', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, text: async () => '' } as never);
    const result = await scrapeCompetitorUrl('https://competitor.com/y');
    expect(result).toBeNull();
  });

  it('handles missing title gracefully', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      text: () => Promise.resolve('<html><body><h1>Just an h1</h1></body></html>'),
    } as never);
    const result = await scrapeCompetitorUrl('https://x.com/');
    expect(result).toEqual({
      url: 'https://x.com/',
      title: '',
      h1: 'Just an h1',
      firstParagraph: '',
    });
  });
});
