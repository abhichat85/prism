import type { MCPTool } from './types';

export const TOOLS: MCPTool[] = [
  {
    name: 'get_posts',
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
    name: 'get_newsletters',
    description: 'List newsletters.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Max results (default 10)' },
      },
    },
  },
  {
    name: 'get_tags',
    description: 'List all tags.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Max results (default 50)' },
      },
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
        collection: { type: 'string', description: 'Filter to collection', enum: ['posts', 'newsletters', 'case-studies', 'docs'] },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_case_studies',
    description: 'List case studies.',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Max results (default 10)' },
        industry: { type: 'string', description: 'Filter by industry' },
      },
    },
  },
];
