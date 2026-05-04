import { describe, expect, it } from 'vitest';
import { HeroBlock } from './hero';
import { ContentBlock } from './content-block';
import { CtaBlock } from './cta';
import { FeaturesBlock } from './features';
import { FaqBlock } from './faq';

describe('Page layout blocks', () => {
  it('HeroBlock has correct slug and fields', () => {
    expect(HeroBlock.slug).toBe('hero');
    const names = HeroBlock.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('heading');
    expect(names).toContain('subheading');
    expect(names).toContain('backgroundImage');
    expect(names).toContain('ctaLabel');
    expect(names).toContain('ctaLink');
  });

  it('ContentBlock has correct slug and a body richText field', () => {
    expect(ContentBlock.slug).toBe('contentSection');
    const bodyField = ContentBlock.fields.find(
      (f) => 'name' in f && f.name === 'body',
    );
    expect(bodyField).toBeDefined();
    if (bodyField && 'type' in bodyField) {
      expect(bodyField.type).toBe('richText');
    }
  });

  it('CtaBlock has correct slug and fields', () => {
    expect(CtaBlock.slug).toBe('cta');
    const names = CtaBlock.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('heading');
    expect(names).toContain('description');
    expect(names).toContain('buttonLabel');
    expect(names).toContain('buttonLink');
    expect(names).toContain('variant');
  });

  it('FeaturesBlock has correct slug and items array', () => {
    expect(FeaturesBlock.slug).toBe('features');
    const names = FeaturesBlock.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('heading');
    expect(names).toContain('items');
  });

  it('FaqBlock has correct slug and items array', () => {
    expect(FaqBlock.slug).toBe('faq');
    const names = FaqBlock.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('heading');
    expect(names).toContain('items');
  });
});
