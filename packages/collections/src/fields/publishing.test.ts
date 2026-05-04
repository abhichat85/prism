import { describe, expect, it } from 'vitest';
import { publishingFields } from './publishing';

describe('publishingFields', () => {
  it('returns reviewStatus and publishedAt by default', () => {
    const fields = publishingFields();
    const names = fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('reviewStatus');
    expect(names).toContain('publishedAt');
  });

  it('omits reviewStatus when includeReviewStatus is false', () => {
    const fields = publishingFields({ includeReviewStatus: false });
    const names = fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).not.toContain('reviewStatus');
    expect(names).toContain('publishedAt');
  });

  it('reviewStatus defaults to draft', () => {
    const fields = publishingFields();
    const reviewStatus = fields.find(
      (f) => 'name' in f && f.name === 'reviewStatus',
    );
    expect(reviewStatus).toBeDefined();
    if (reviewStatus && 'defaultValue' in reviewStatus) {
      expect(reviewStatus.defaultValue).toBe('draft');
    }
  });

  it('publishedAt is indexed', () => {
    const fields = publishingFields();
    const publishedAt = fields.find(
      (f) => 'name' in f && f.name === 'publishedAt',
    );
    expect(publishedAt).toBeDefined();
    if (publishedAt && 'index' in publishedAt) {
      expect(publishedAt.index).toBe(true);
    }
  });
});
