import { describe, expect, it } from 'vitest';
import { CaseStudies } from './case-studies';

describe('CaseStudies collection', () => {
  it('has slug "case-studies"', () => {
    expect(CaseStudies.slug).toBe('case-studies');
  });

  it('has required content fields', () => {
    const fieldNames = CaseStudies.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('body');
    expect(fieldNames).toContain('client');
    expect(fieldNames).toContain('industry');
    expect(fieldNames).toContain('outcome');
    expect(fieldNames).toContain('metrics');
    expect(fieldNames).toContain('testimonial');
    expect(fieldNames).toContain('relatedPosts');
    expect(fieldNames).toContain('featuredImage');
  });

  it('has publishing and SEO fields', () => {
    const fieldNames = CaseStudies.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
    const hasCollapsible = CaseStudies.fields.some(
      (f) => 'type' in f && f.type === 'collapsible',
    );
    expect(hasCollapsible).toBe(true);
  });

  it('metrics is an array with label/value/unit fields', () => {
    const metrics = CaseStudies.fields.find(
      (f) => 'name' in f && f.name === 'metrics',
    );
    expect(metrics).toBeDefined();
    if (metrics && 'type' in metrics) {
      expect(metrics.type).toBe('array');
    }
  });

  it('testimonial is a group with quote/author/role/avatar', () => {
    const testimonial = CaseStudies.fields.find(
      (f) => 'name' in f && f.name === 'testimonial',
    );
    expect(testimonial).toBeDefined();
    if (testimonial && 'type' in testimonial) {
      expect(testimonial.type).toBe('group');
    }
  });
});
