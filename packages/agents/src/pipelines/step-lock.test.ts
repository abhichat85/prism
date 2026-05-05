import { describe, expect, it } from 'vitest';
import { StepLock } from './step-lock';

describe('StepLock', () => {
  it('allows sequential access without blocking', async () => {
    const lock = new StepLock();
    const results: number[] = [];

    await lock.withLock(async () => { results.push(1); });
    await lock.withLock(async () => { results.push(2); });
    await lock.withLock(async () => { results.push(3); });

    expect(results).toEqual([1, 2, 3]);
  });

  it('serializes concurrent access', async () => {
    const lock = new StepLock();
    const results: number[] = [];

    const p1 = lock.withLock(async () => {
      await new Promise((r) => setTimeout(r, 50));
      results.push(1);
    });
    const p2 = lock.withLock(async () => {
      results.push(2);
    });
    const p3 = lock.withLock(async () => {
      results.push(3);
    });

    await Promise.all([p1, p2, p3]);
    expect(results).toEqual([1, 2, 3]);
  });

  it('releases lock even if function throws', async () => {
    const lock = new StepLock();
    const results: number[] = [];

    try {
      await lock.withLock(async () => { throw new Error('fail'); });
    } catch { /* expected */ }

    await lock.withLock(async () => { results.push(1); });
    expect(results).toEqual([1]);
  });

  it('handles many concurrent operations in order', async () => {
    const lock = new StepLock();
    const results: number[] = [];

    const promises = Array.from({ length: 10 }, (_, i) =>
      lock.withLock(async () => { results.push(i); }),
    );

    await Promise.all(promises);
    expect(results).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
});
