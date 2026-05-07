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

  it('uses fallback values when env vars are missing without throwing', async () => {
    delete process.env.PRISM_BASE_URL;
    delete process.env.PRISM_API_KEY;
    vi.resetModules();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const mod = await import('./prism-client');
    expect(mod.prism).toBeDefined();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('does not warn when both env vars are set', async () => {
    process.env.PRISM_BASE_URL = 'https://cms.example.com';
    process.env.PRISM_API_KEY = 'prk_test';
    vi.resetModules();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await import('./prism-client');
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});
