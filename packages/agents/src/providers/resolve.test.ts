import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resolveAgentConfig } from './resolve';

describe('resolveAgentConfig', () => {
  const originalEnv = { ...process.env };
  beforeEach(() => {
    for (const k of Object.keys(process.env)) {
      if (k.startsWith('AGENT_')) delete process.env[k];
    }
  });
  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('returns hardcoded default when nothing is configured', () => {
    const cfg = resolveAgentConfig('writer', null);
    expect(cfg.provider).toBe('anthropic');
    expect(cfg.model).toBe('claude-sonnet-4-6');
  });

  it('uses env vars when both PROVIDER and MODEL are set', () => {
    process.env.AGENT_WRITER_PROVIDER = 'openai';
    process.env.AGENT_WRITER_MODEL = 'gpt-4o';
    const cfg = resolveAgentConfig('writer', null);
    expect(cfg.provider).toBe('openai');
    expect(cfg.model).toBe('gpt-4o');
  });

  it('falls through to defaults if only env PROVIDER is set', () => {
    process.env.AGENT_WRITER_PROVIDER = 'openai';
    const cfg = resolveAgentConfig('writer', null);
    expect(cfg.provider).toBe('anthropic');
    expect(cfg.model).toBe('claude-sonnet-4-6');
  });

  it('respects BASE_URL and API_KEY env vars', () => {
    process.env.AGENT_WRITER_PROVIDER = 'ollama';
    process.env.AGENT_WRITER_MODEL = 'llama3';
    process.env.AGENT_WRITER_BASE_URL = 'http://my-ollama:11434';
    process.env.AGENT_WRITER_API_KEY = 'sk-test';
    const cfg = resolveAgentConfig('writer', null);
    expect(cfg.baseURL).toBe('http://my-ollama:11434');
    expect(cfg.apiKey).toBe('sk-test');
  });

  it('uses tenant override over env vars', () => {
    process.env.AGENT_WRITER_PROVIDER = 'openai';
    process.env.AGENT_WRITER_MODEL = 'gpt-4o';
    const cfg = resolveAgentConfig('writer', {
      writer: { provider: 'mistral', model: 'mistral-large' },
    });
    expect(cfg.provider).toBe('mistral');
    expect(cfg.model).toBe('mistral-large');
  });

  it('handles factCheck → FACTCHECK env key correctly', () => {
    process.env.AGENT_FACTCHECK_PROVIDER = 'google';
    process.env.AGENT_FACTCHECK_MODEL = 'gemini-1.5-flash';
    const cfg = resolveAgentConfig('factCheck', null);
    expect(cfg.provider).toBe('google');
    expect(cfg.model).toBe('gemini-1.5-flash');
  });

  it('handles brandVoice → BRANDVOICE env key correctly', () => {
    process.env.AGENT_BRANDVOICE_PROVIDER = 'mistral';
    process.env.AGENT_BRANDVOICE_MODEL = 'mistral-small';
    const cfg = resolveAgentConfig('brandVoice', null);
    expect(cfg.provider).toBe('mistral');
  });

  it('returns default when tenantConfig has the key but is undefined', () => {
    const cfg = resolveAgentConfig('writer', { writer: undefined });
    expect(cfg.provider).toBe('anthropic');
  });
});
