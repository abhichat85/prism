import { describe, expect, it } from 'vitest';

describe('@prism/react', () => {
  it('exports PrismProvider', async () => {
    const mod = await import('./index');
    expect(mod.PrismProvider).toBeDefined();
    expect(typeof mod.PrismProvider).toBe('function');
  });

  it('exports usePosts hook', async () => {
    const mod = await import('./index');
    expect(mod.usePosts).toBeDefined();
    expect(typeof mod.usePosts).toBe('function');
  });

  it('exports usePost hook', async () => {
    const mod = await import('./index');
    expect(mod.usePost).toBeDefined();
    expect(typeof mod.usePost).toBe('function');
  });

  it('exports useNewsletter hook', async () => {
    const mod = await import('./index');
    expect(mod.useNewsletter).toBeDefined();
  });

  it('exports useTags hook', async () => {
    const mod = await import('./index');
    expect(mod.useTags).toBeDefined();
  });

  it('exports useSemanticSearch hook', async () => {
    const mod = await import('./index');
    expect(mod.useSemanticSearch).toBeDefined();
  });

  it('exports usePrismContext', async () => {
    const mod = await import('./index');
    expect(mod.usePrismContext).toBeDefined();
  });
});
