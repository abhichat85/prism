import { createPrismClient } from '@prism/core';
import { TOOLS } from './tools';
import type { MCPRequest, MCPResponse, MCPToolResult } from './types';

export interface PrismMCPServerConfig {
  baseUrl: string;
  apiKey: string;
}

export function createPrismMCPServer(config: PrismMCPServerConfig) {
  const client = createPrismClient({ baseUrl: config.baseUrl, apiKey: config.apiKey });

  async function handleToolCall(name: string, args: Record<string, unknown>): Promise<MCPToolResult> {
    try {
      switch (name) {
        case 'list_posts': {
          const result = await client.posts.list({
            limit: Math.min((args.limit as number) ?? 10, 50),
            sort: (args.sort as string) ?? '-publishedAt',
          });
          return { content: [{ type: 'text', text: JSON.stringify(result.docs, null, 2) }] };
        }

        case 'get_post': {
          const post = await client.posts.bySlug(args.slug as string);
          return { content: [{ type: 'text', text: JSON.stringify(post, null, 2) }] };
        }

        case 'search_content': {
          const url = new URL('/api/search', config.baseUrl);
          url.searchParams.set('q', args.query as string);
          url.searchParams.set('limit', String((args.limit as number) ?? 5));
          if (args.collection) url.searchParams.set('collection', args.collection as string);

          const res = await fetch(url.toString(), {
            headers: { 'x-prism-api-key': config.apiKey },
          });
          const data = await res.json();
          return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
        }

        case 'list_tags': {
          const result = await client.tags.list({ limit: (args.limit as number) ?? 50 });
          return { content: [{ type: 'text', text: JSON.stringify(result.docs, null, 2) }] };
        }

        case 'get_analytics': {
          const url = new URL('/api/analytics/summary', config.baseUrl);
          url.searchParams.set('tenantId', args.tenantId as string);
          url.searchParams.set('days', String((args.days as number) ?? 30));

          const res = await fetch(url.toString(), {
            headers: { 'x-prism-api-key': config.apiKey },
          });
          const data = await res.json();
          return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
        }

        case 'create_brief': {
          const keywords = args.keywords
            ? (args.keywords as string).split(',').map((k) => ({ keyword: k.trim() }))
            : [];

          const body: Record<string, unknown> = {
            title: args.title,
            topic: args.topic,
            targetCollection: args.targetCollection,
            keywords,
            status: 'suggested',
            source: 'manual',
          };
          if (args.targetAudience) body.targetAudience = args.targetAudience;
          if (args.tone) body.tone = args.tone;

          const res = await fetch(`${config.baseUrl.replace(/\/$/, '')}/api/content-briefs`, {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              'x-prism-api-key': config.apiKey,
            },
            body: JSON.stringify(body),
          });
          const data = await res.json();
          return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
        }

        default:
          return { content: [{ type: 'text', text: `Unknown tool: ${name}` }], isError: true };
      }
    } catch (err) {
      return {
        content: [{ type: 'text', text: `Error: ${err instanceof Error ? err.message : 'Unknown error'}` }],
        isError: true,
      };
    }
  }

  function handleRequest(request: MCPRequest): MCPResponse | Promise<MCPResponse> {
    switch (request.method) {
      case 'initialize':
        return {
          jsonrpc: '2.0',
          id: request.id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: { name: 'prism-mcp', version: '0.1.0' },
          },
        };

      case 'tools/list':
        return {
          jsonrpc: '2.0',
          id: request.id,
          result: { tools: TOOLS },
        };

      case 'tools/call':
        return handleToolCall(
          (request.params as { name: string }).name,
          (request.params as { arguments?: Record<string, unknown> }).arguments ?? {},
        ).then((result) => ({
          jsonrpc: '2.0' as const,
          id: request.id,
          result,
        }));

      default:
        return {
          jsonrpc: '2.0',
          id: request.id,
          error: { code: -32601, message: `Method not found: ${request.method}` },
        };
    }
  }

  return { handleRequest, tools: TOOLS };
}
