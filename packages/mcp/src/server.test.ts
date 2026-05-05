import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { createPrismMCPServer } from './server';

// Mock @prism/core
vi.mock('@prism/core', () => ({
  createPrismClient: () => ({
    posts: {
      list: vi.fn().mockResolvedValue({ docs: [{ title: 'Test Post', slug: 'test' }], totalDocs: 1 }),
      bySlug: vi.fn().mockResolvedValue({ title: 'Test Post', slug: 'test', body: 'content' }),
    },
    newsletters: {
      list: vi.fn().mockResolvedValue({ docs: [{ subject: 'Newsletter 1' }], totalDocs: 1 }),
    },
    tags: {
      list: vi.fn().mockResolvedValue({ docs: [{ label: 'AI', slug: 'ai' }], totalDocs: 1 }),
    },
    caseStudies: {
      list: vi.fn().mockResolvedValue({ docs: [], totalDocs: 0 }),
    },
  }),
}));

describe('createPrismMCPServer', () => {
  const server = createPrismMCPServer({ baseUrl: 'http://localhost:3000', apiKey: 'prk_test' });

  it('responds to initialize', async () => {
    const res = await server.handleRequest({ jsonrpc: '2.0', id: 1, method: 'initialize' });
    expect(res.result).toHaveProperty('protocolVersion');
    expect((res.result as { serverInfo: { name: string } }).serverInfo.name).toBe('prism-mcp');
  });

  it('lists tools', async () => {
    const res = await server.handleRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    const tools = (res.result as { tools: unknown[] }).tools;
    expect(tools.length).toBe(6);
  });

  it('handles get_posts tool call', async () => {
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'get_posts', arguments: { limit: 5 } },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0].text).toContain('Test Post');
  });

  it('handles get_post tool call', async () => {
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'get_post', arguments: { slug: 'test' } },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0].text).toContain('test');
  });

  it('handles get_tags tool call', async () => {
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'get_tags', arguments: {} },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0].text).toContain('AI');
  });

  it('returns error for unknown method', async () => {
    const res = await server.handleRequest({ jsonrpc: '2.0', id: 6, method: 'unknown/method' });
    expect(res.error).toBeDefined();
    expect(res.error!.code).toBe(-32601);
  });

  it('returns error for unknown tool', async () => {
    const res = await server.handleRequest({
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/call',
      params: { name: 'nonexistent', arguments: {} },
    });
    const content = (res.result as { content: Array<{ text: string }> }).content;
    expect(content[0].text).toContain('Unknown tool');
  });
});
