import type { MCPTool } from './types';

export const TOOLS: MCPTool[] = [
  {
    name: 'list_posts',
    description: 'List published blog posts with optional filters.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Max results (default 10, max 50)' },
        tag: { type: 'string', description: 'Filter by tag slug' },
        sort: { type: 'string', description: 'Sort field (e.g. "-publishedAt")' },
      },
    },
  },
  {
    name: 'get_post',
    description: 'Get a single post by slug with full body content.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: 'Post slug' },
      },
      required: ['slug'],
    },
  },
  {
    name: 'search_content',
    description: 'Semantic search across all content using AI embeddings.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Natural language search query' },
        limit: { type: 'number', description: 'Max results (default 5)' },
        collection: {
          type: 'string',
          description: 'Filter to collection',
          enum: ['posts', 'newsletters', 'case-studies', 'docs'],
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'list_tags',
    description: 'List all tags for the tenant.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Max results (default 50)' },
      },
    },
  },
  {
    name: 'get_analytics',
    description: 'Get content performance analytics summary (KPIs + top posts) for a tenant.',
    inputSchema: {
      type: 'object',
      properties: {
        tenantId: { type: 'string', description: 'Tenant ID to fetch analytics for' },
        days: { type: 'number', description: 'Lookback window in days (default 30)' },
      },
      required: ['tenantId'],
    },
  },
  {
    name: 'create_brief',
    description: 'Create a new content brief to kick off an AI content pipeline.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Brief title' },
        topic: { type: 'string', description: 'What the content should cover' },
        targetCollection: {
          type: 'string',
          description: 'Destination collection for the generated content',
          enum: ['posts', 'newsletters', 'case-studies', 'docs'],
        },
        keywords: { type: 'string', description: 'Comma-separated SEO target keywords' },
        targetAudience: { type: 'string', description: 'Intended reader persona' },
        tone: {
          type: 'string',
          description: 'Writing tone',
          enum: ['professional', 'conversational', 'technical', 'storytelling'],
        },
      },
      required: ['title', 'topic', 'targetCollection'],
    },
  },
];
