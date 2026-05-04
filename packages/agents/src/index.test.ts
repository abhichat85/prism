import { describe, expect, it } from 'vitest';
import { PHASE_3_VERSION } from './index';

describe('@prism/agents barrel', () => {
  it('exports PHASE_3_VERSION', () => {
    expect(PHASE_3_VERSION).toBe('0.0.0');
  });
});
