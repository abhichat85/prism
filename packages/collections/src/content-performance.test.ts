import { describe, expect, it } from 'vitest';
import { ContentPerformance } from './content-performance';

describe('ContentPerformance collection', () => {
  it('has slug "content-performance"', () => {
    expect(ContentPerformance.slug).toBe('content-performance');
  });

  it('has all metric fields', () => {
    const names = ContentPerformance.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('post');
    expect(names).toContain('source');
    expect(names).toContain('pageViews');
    expect(names).toContain('uniqueVisitors');
    expect(names).toContain('avgTimeOnPage');
    expect(names).toContain('bounceRate');
    expect(names).toContain('conversions');
    expect(names).toContain('measuredAt');
  });

  it('post and source and measuredAt are required', () => {
    const post = ContentPerformance.fields.find((f) => 'name' in f && f.name === 'post');
    expect((post as { required?: boolean }).required).toBe(true);
    const source = ContentPerformance.fields.find((f) => 'name' in f && f.name === 'source');
    expect((source as { required?: boolean }).required).toBe(true);
    const measuredAt = ContentPerformance.fields.find(
      (f) => 'name' in f && f.name === 'measuredAt',
    );
    expect((measuredAt as { required?: boolean }).required).toBe(true);
  });

  it('versioning is not enabled', () => {
    expect(ContentPerformance.versions).toBeFalsy();
  });
});
