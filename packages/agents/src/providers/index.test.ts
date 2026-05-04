import { describe, expect, it } from 'vitest';
import { getModelForAgent } from './index';

describe('getModelForAgent', () => {
  it('returns a model for the default writer config (anthropic)', () => {
    const model = getModelForAgent('writer', null);
    expect(model).toBeDefined();
    expect((model as { modelId?: string }).modelId).toMatch(/sonnet/);
  });

  it('respects per-tenant openai override', () => {
    const model = getModelForAgent('writer', {
      writer: { provider: 'openai', model: 'gpt-4o' },
    });
    expect((model as { modelId?: string }).modelId).toBe('gpt-4o');
  });

  it('falls back to OpenAI-compatible adapter for unknown provider strings', () => {
    const model = getModelForAgent('writer', {
      writer: {
        provider: 'groq',
        model: 'llama-3-70b',
        baseURL: 'https://api.groq.com/openai/v1',
        apiKey: 'gsk_test',
      },
    });
    expect(model).toBeDefined();
  });

  it('routes ollama requests through ollama adapter', () => {
    const model = getModelForAgent('research', {
      research: { provider: 'ollama', model: 'llama3', baseURL: 'http://localhost:11434/api' },
    });
    expect(model).toBeDefined();
  });

  it('routes google requests through google adapter', () => {
    const model = getModelForAgent('translator', {
      translator: { provider: 'google', model: 'gemini-1.5-flash' },
    });
    expect(model).toBeDefined();
  });
});
