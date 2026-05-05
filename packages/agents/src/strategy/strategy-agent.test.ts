import { describe, expect, it, vi } from 'vitest';

const scrapeMock = vi.hoisted(() => vi.fn());
vi.mock('./scrape', () => ({ scrapeCompetitorUrl: (u: string) => scrapeMock(u) }));

const semanticSearchMock = vi.hoisted(() => vi.fn());
vi.mock('../embeddings/search', () => ({
  semanticSearch: (a: unknown) => semanticSearchMock(a),
}));

const generateBriefMock = vi.hoisted(() => vi.fn());
vi.mock('./brief-generator', () => ({ generateBrief: (a: unknown) => generateBriefMock(a) }));

import { runStrategyScan } from './strategy-agent';

function fakePayload() {
  const tenant = {
    id: 'ten-1',
    competitorUrls: [{ url: 'https://comp.com/a' }, { url: 'https://comp.com/b' }],
    agentConfig: null,
  };
  const findByID = vi.fn().mockResolvedValue(tenant);
  const find = vi.fn().mockResolvedValue({ docs: [] });
  const create = vi.fn().mockResolvedValue({ id: 'brief-new' });
  return { payload: { findByID, find, create } as never, create };
}

describe('runStrategyScan', () => {
  it('creates suggested briefs for content gaps', async () => {
    scrapeMock.mockImplementation(async (u: string) => ({
      url: u,
      title: `Title for ${u}`,
      h1: `Topic ${u}`,
      firstParagraph: 'p',
    }));
    semanticSearchMock.mockResolvedValue([
      { docId: 'p1', collection: 'posts', score: 0.2, content: 'x' },
    ]);
    generateBriefMock.mockResolvedValue({
      title: 'Generated Brief',
      topic: 'topic',
      keywords: ['k'],
      targetAudience: 'a',
      tone: 'professional',
      outlineH2s: ['h1', 'h2', 'h3'],
      tokensIn: 1,
      tokensOut: 1,
      model: 'm',
    });

    const { payload, create } = fakePayload();
    const result = await runStrategyScan({ payload, tenantId: 'ten-1' });
    expect(result.briefsCreated).toBe(2);
    expect(create).toHaveBeenCalledTimes(2);
    const firstCall = create.mock.calls[0]?.[0];
    expect(firstCall?.collection).toBe('content-briefs');
    expect(firstCall?.data.source).toBe('strategy_agent');
    expect(firstCall?.data.status).toBe('suggested');
  });

  it('skips topics that are not gaps', async () => {
    scrapeMock.mockImplementation(async (u: string) => ({
      url: u,
      title: 'Existing topic',
      h1: 'h',
      firstParagraph: 'p',
    }));
    semanticSearchMock.mockResolvedValue([
      { docId: 'p1', collection: 'posts', score: 0.95, content: 'x' },
    ]);
    const { payload, create } = fakePayload();
    const result = await runStrategyScan({ payload, tenantId: 'ten-1' });
    expect(result.briefsCreated).toBe(0);
    expect(create).not.toHaveBeenCalled();
  });
});
