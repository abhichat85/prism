import { describe, expect, it, vi } from 'vitest';
import type { AgentContext } from './base';
import { previewOf, runWithTelemetry } from './base';

describe('previewOf', () => {
  it('returns the first 500 chars of a string', () => {
    const text = 'a'.repeat(700);
    expect(previewOf(text)).toHaveLength(500);
  });

  it('handles short strings unchanged', () => {
    expect(previewOf('hello')).toBe('hello');
  });

  it('JSON-stringifies non-string outputs and truncates', () => {
    const out = { foo: 'bar', deeply: { nested: 'x'.repeat(600) } };
    const preview = previewOf(out);
    expect(preview.length).toBeLessThanOrEqual(500);
    expect(preview).toContain('foo');
  });

  it('returns empty string for null/undefined', () => {
    expect(previewOf(null)).toBe('');
    expect(previewOf(undefined)).toBe('');
  });
});

describe('runWithTelemetry', () => {
  const ctx: AgentContext = {
    tenantId: 't1',
    tenantConfig: null,
    payload: {} as never,
    jobId: 'job-1',
  };

  it('wraps successful runs with model + token telemetry', async () => {
    const fn = vi.fn().mockResolvedValue({
      output: { hello: 'world' },
      tokensIn: 10,
      tokensOut: 20,
      model: 'anthropic/claude-haiku-4-5',
    });

    const result = await runWithTelemetry('writer', ctx, fn);
    expect(result.output).toEqual({ hello: 'world' });
    expect(result.preview).toContain('hello');
    expect(result.tokensIn).toBe(10);
    expect(result.model).toBe('anthropic/claude-haiku-4-5');
    expect(fn).toHaveBeenCalledWith(ctx);
  });

  it('throws if the inner function throws', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('boom'));
    await expect(runWithTelemetry('writer', ctx, fn)).rejects.toThrow('boom');
  });
});
