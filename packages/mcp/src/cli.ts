#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { createPrismMCPServer } from './server';
import type { MCPRequest } from './types';

const baseUrl = process.argv.find((a) => a.startsWith('--base-url='))?.split('=')[1]
  ?? process.env.PRISM_BASE_URL
  ?? 'http://localhost:3000';

const apiKey = process.argv.find((a) => a.startsWith('--api-key='))?.split('=')[1]
  ?? process.env.PRISM_API_KEY
  ?? '';

if (!apiKey) {
  console.error('Error: --api-key=<key> or PRISM_API_KEY env var required');
  process.exit(1);
}

const server = createPrismMCPServer({ baseUrl, apiKey });

const rl = createInterface({ input: process.stdin });

rl.on('line', async (line) => {
  try {
    const request = JSON.parse(line) as MCPRequest;
    const response = await server.handleRequest(request);
    process.stdout.write(JSON.stringify(response) + '\n');
  } catch (err) {
    const errorResponse = {
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error' },
    };
    process.stdout.write(JSON.stringify(errorResponse) + '\n');
  }
});
