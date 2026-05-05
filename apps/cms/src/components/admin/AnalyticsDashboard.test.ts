import { describe, expect, it } from 'vitest';

// Simple structural test (no DOM rendering needed for this component)
describe('AnalyticsDashboard', () => {
  it('exports as default', async () => {
    const mod = await import('./AnalyticsDashboard');
    expect(mod.default).toBeDefined();
    expect(typeof mod.default).toBe('function');
  });
});
