import { describe, expect, it, beforeEach, vi } from 'vitest';

describe('prism-client singleton', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.PRISM_BASE_URL = 'https://cms.example.com';
    process.env.PRISM_API_KEY = 'prk_test';
  });

  it('returns the same instance across imports', async () => {
    const m1 = await import('./prism-client');
    const m2 = await import('./prism-client');
    expect(m1.prism).toBe(m2.prism);
  });

  it('throws if PRISM_BASE_URL is missing', async () => {
    delete process.env.PRISM_BASE_URL;
    vi.resetModules();
    await expect(import('./prism-client')).rejects.toThrow(/PRISM_BASE_URL/);
  });

  it('throws if PRISM_API_KEY is missing', async () => {
    delete process.env.PRISM_API_KEY;
    vi.resetModules();
    await expect(import('./prism-client')).rejects.toThrow(/PRISM_API_KEY/);
  });
});
