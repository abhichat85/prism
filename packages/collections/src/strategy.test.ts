import { describe, expect, it } from 'vitest';
import { Strategy } from './strategy';

describe('Strategy collection', () => {
  it('has slug "strategy"', () => {
    expect(Strategy.slug).toBe('strategy');
  });

  it('has pillars array field', () => {
    const fields = Strategy.fields as Array<{ name: string; type: string }>;
    const pillars = fields.find((f) => f.name === 'pillars');
    expect(pillars).toBeDefined();
    expect(pillars!.type).toBe('array');
  });

  it('has voiceTraits array field', () => {
    const fields = Strategy.fields as Array<{ name: string; type: string }>;
    const traits = fields.find((f) => f.name === 'voiceTraits');
    expect(traits).toBeDefined();
    expect(traits!.type).toBe('array');
  });

  it('has brandStatement richText field', () => {
    const fields = Strategy.fields as Array<{ name: string; type: string }>;
    const stmt = fields.find((f) => f.name === 'brandStatement');
    expect(stmt).toBeDefined();
    expect(stmt!.type).toBe('richText');
  });

  it('uses tenant-scoped access controls', () => {
    expect(Strategy.access?.read).toBeDefined();
    expect(Strategy.access?.create).toBeDefined();
    expect(Strategy.access?.update).toBeDefined();
  });
});
