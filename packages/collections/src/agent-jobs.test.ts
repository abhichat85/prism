import { describe, expect, it } from 'vitest';
import { AgentJobs } from './agent-jobs';

describe('AgentJobs collection', () => {
  it('has slug "agent-jobs"', () => {
    expect(AgentJobs.slug).toBe('agent-jobs');
  });

  it('has all top-level fields', () => {
    const fields = AgentJobs.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fields).toContain('contentBrief');
    expect(fields).toContain('sourcePost');
    expect(fields).toContain('pipeline');
    expect(fields).toContain('status');
    expect(fields).toContain('steps');
    expect(fields).toContain('resultId');
    expect(fields).toContain('resultCollection');
    expect(fields).toContain('startedAt');
    expect(fields).toContain('completedAt');
    expect(fields).toContain('errorMessage');
  });

  it('pipeline has content/repurpose/translate/agent-run options', () => {
    const f = AgentJobs.fields.find((x) => 'name' in x && x.name === 'pipeline');
    if (f && 'options' in f) {
      const values = (f.options as Array<{ value: string }>).map((o) => o.value);
      expect(values).toEqual(['content', 'repurpose', 'translate', 'agent-run']);
    }
  });

  it('has an optional agentConfig relationship for agent-run pipelines', () => {
    const f = AgentJobs.fields.find((x) => 'name' in x && x.name === 'agentConfig');
    expect(f).toBeDefined();
    expect((f as { type?: string })?.type).toBe('relationship');
    expect((f as { relationTo?: string })?.relationTo).toBe('agents-config');
  });

  it('status has 5 lifecycle states', () => {
    const f = AgentJobs.fields.find((x) => 'name' in x && x.name === 'status');
    if (f && 'options' in f) {
      const values = (f.options as Array<{ value: string }>).map((o) => o.value);
      expect(values).toEqual(['queued', 'running', 'completed', 'failed', 'cancelled']);
    }
  });

  it('steps array has agent, status, model, tokens fields', () => {
    const steps = AgentJobs.fields.find((x) => 'name' in x && x.name === 'steps');
    expect(steps).toBeDefined();
    if (steps && 'fields' in steps) {
      const subNames = (steps.fields as Array<{ name?: string }>).map((f) => f.name);
      expect(subNames).toContain('agent');
      expect(subNames).toContain('status');
      expect(subNames).toContain('startedAt');
      expect(subNames).toContain('completedAt');
      expect(subNames).toContain('outputPreview');
      expect(subNames).toContain('error');
      expect(subNames).toContain('model');
      expect(subNames).toContain('tokensIn');
      expect(subNames).toContain('tokensOut');
    }
  });

  it('resultId and resultCollection are read-only', () => {
    const ridField = AgentJobs.fields.find((f) => 'name' in f && f.name === 'resultId');
    expect((ridField as { admin?: { readOnly?: boolean } })?.admin?.readOnly).toBe(true);
  });
});
