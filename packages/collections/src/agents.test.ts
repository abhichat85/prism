import { describe, expect, it } from 'vitest';
import { Agents } from './agents';

describe('Agents collection', () => {
  it('has slug "agents-config"', () => {
    // Distinct from the existing `agent-jobs` collection and from any reserved
    // namespace inside the multi-tenant plugin.
    expect(Agents.slug).toBe('agents-config');
  });

  it('has type field with 4 options', () => {
    const fields = Agents.fields as Array<{ name: string; type: string; options?: unknown[] }>;
    const type = fields.find((f) => f.name === 'type');
    expect(type).toBeDefined();
    expect(type!.type).toBe('select');
    expect(type!.options).toHaveLength(4);
  });

  it('has status field with running/idle options', () => {
    const fields = Agents.fields as Array<{ name: string; type: string; options?: unknown[] }>;
    const status = fields.find((f) => f.name === 'status');
    expect(status).toBeDefined();
    expect(status!.options).toHaveLength(2);
  });

  it('has prompt textarea field', () => {
    const fields = Agents.fields as Array<{ name: string; type: string }>;
    const prompt = fields.find((f) => f.name === 'prompt');
    expect(prompt).toBeDefined();
    expect(prompt!.type).toBe('textarea');
  });

  it('has model field defaulting to claude-sonnet', () => {
    const fields = Agents.fields as Array<{ name: string; defaultValue?: unknown }>;
    const model = fields.find((f) => f.name === 'model');
    expect(model!.defaultValue).toBe('claude-sonnet');
  });

  it('uses tenant-scoped access controls', () => {
    expect(Agents.access?.read).toBeDefined();
    expect(Agents.access?.create).toBeDefined();
  });
});
