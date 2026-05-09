import { describe, expect, it, vi, beforeEach } from 'vitest';
import { createPrismMCPServer } from './server';

// Mock @prism/core
vi.mock('@prism/core', () => ({
  createPrismClient: () => ({
    posts: {
      list: vi.fn().mockResolvedValue({ docs: [{ title: 'Test Post', slug: 'test' }], totalDocs: 1 }),
      bySlug: vi.fn().mockResolvedValue({ title: 'Test Post', slug: 'test', body: 'content' }),
    },
    tags: {
      list: vi.fn().mockResolvedValue({ docs: [{ label: 'AI', slug: 'ai' }], totalDocs: 1 }),
    },
  }),
}));

// Mock global fetch for tools that use it directly (search_content, get_analytics, create_brief)
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('createPrismMCPServer', () => {
  const server = createPrismMCPServer({ baseUrl: 'http://localhost:3000', apiKey: 'prk_test' });

  beforeEach(() => {
    mockFetch.mockReset();
  });

  it('responds to initialize', async () => {
    const res = await server.handleRequest({ jsonrpc: '2.0', id: 1, method: 'initialize' });
    expect(res.result).toHaveProperty('protocolVersion');
    expect((res.result as { serverInfo: { name: string } }).serverInfo.name).toBe('prism-mcp');
  });

  it('lists exactly 6 tools matching the spec', async () => {
    const res = await server.handleRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    const tools = (res.result as { tools: Array<{ name: string }> }).tools;
    expect(tools.length).toBe(6);
    const names = tools.map((t) => t.name);
    expect(names).toContain('list_posts');
    expect(names).toContain('get_post');
    expect(names).toContain('search_content');
    expect(names).toContain('list_tags');
    expect(names).toContain('get_analytics');
    expect(names).toContain('create_brief');
  });

  it('handles list_posts tool call', async () => {
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'list_posts', arguments: { limit: 5 } },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0]!.text).toContain('Test Post');
  });

  it('handles get_post tool call', async () => {
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'get_post', arguments: { slug: 'test' } },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0]!.text).toContain('test');
  });

  it('handles list_tags tool call', async () => {
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'list_tags', arguments: {} },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0]!.text).toContain('AI');
  });

  it('handles search_content tool call', async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ results: [{ title: 'Match', score: 0.9 }] }),
    });
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: { name: 'search_content', arguments: { query: 'AI content', limit: 3 } },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0]!.text).toContain('Match');
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/search'),
      expect.objectContaining({ headers: expect.objectContaining({ 'x-prism-api-key': 'prk_test' }) }),
    );
  });

  it('handles get_analytics tool call', async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({
        period: { days: 30, since: '2026-04-09T00:00:00.000Z' },
        kpis: { totalPageViews: 1500, totalUniqueVisitors: 800 },
        topPosts: [],
        totalRecords: 42,
      }),
    });
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/call',
      params: { name: 'get_analytics', arguments: { tenantId: 'ten_abc', days: 30 } },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0]!.text).toContain('totalPageViews');
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/analytics/summary'),
      expect.objectContaining({ headers: expect.objectContaining({ 'x-prism-api-key': 'prk_test' }) }),
    );
  });

  it('handles create_brief tool call', async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ id: 'brief_123', title: 'AI Trends 2026', status: 'suggested' }),
    });
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 8,
      method: 'tools/call',
      params: {
        name: 'create_brief',
        arguments: {
          title: 'AI Trends 2026',
          topic: 'Top AI trends for enterprise content teams',
          targetCollection: 'posts',
          keywords: 'AI, content, automation',
          tone: 'professional',
        },
      },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0]!.text).toContain('brief_123');
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/content-briefs'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'x-prism-api-key': 'prk_test' }),
      }),
    );
  });

  it('returns error for unknown method', async () => {
    const res = await server.handleRequest({ jsonrpc: '2.0', id: 9, method: 'unknown/method' });
    expect(res.error).toBeDefined();
    expect(res.error!.code).toBe(-32601);
  });

  it('returns error for unknown tool', async () => {
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: { name: 'nonexistent', arguments: {} },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0]!.text).toContain('Unknown tool');
  });
});
