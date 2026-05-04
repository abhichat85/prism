import { describe, expect, it } from 'vitest';
import { AGENT_NAMES } from './types';
import { HARDCODED_DEFAULTS } from './defaults';

describe('HARDCODED_DEFAULTS', () => {
  it('has an entry for every agent', () => {
    for (const agent of AGENT_NAMES) {
      expect(HARDCODED_DEFAULTS[agent]).toBeDefined();
    }
  });

  it('image agent uses an image-capable provider/model', () => {
    expect(HARDCODED_DEFAULTS.image.provider).toBe('openai');
    expect(HARDCODED_DEFAULTS.image.model).toMatch(/dall-e/);
  });

  it('writer uses a higher-capability model than research', () => {
    expect(HARDCODED_DEFAULTS.writer.model).toMatch(/sonnet/);
    expect(HARDCODED_DEFAULTS.research.model).toMatch(/haiku/);
  });
});
