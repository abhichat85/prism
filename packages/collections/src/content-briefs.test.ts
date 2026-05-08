import { describe, expect, it } from 'vitest';
import { ContentBriefs } from './content-briefs';

describe('ContentBriefs collection', () => {
  it('has slug "content-briefs"', () => {
    expect(ContentBriefs.slug).toBe('content-briefs');
  });

  it('uses title as admin title', () => {
    expect(ContentBriefs.admin?.useAsTitle).toBe('title');
  });

  it('has all required fields', () => {
    const fields = ContentBriefs.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fields).toContain('title');
    expect(fields).toContain('topic');
    expect(fields).toContain('targetCollection');
    expect(fields).toContain('keywords');
    expect(fields).toContain('targetAudience');
    expect(fields).toContain('tone');
    expect(fields).toContain('outline');
    expect(fields).toContain('status');
    expect(fields).toContain('source');
    expect(fields).toContain('agentJob');
    expect(fields).toContain('performanceContext');
  });

  it('targetCollection has the four valid options', () => {
    const targetCol = ContentBriefs.fields.find(
      (f) => 'name' in f && f.name === 'targetCollection',
    );
    expect(targetCol).toBeDefined();
    if (targetCol && 'options' in targetCol) {
      const values = (targetCol.options as Array<{ value: string }>).map((o) => o.value);
      expect(values).toEqual(['posts', 'newsletters', 'case-studies', 'docs']);
    }
  });

  it('status has 6 options including suggested and dismissed', () => {
    const status = ContentBriefs.fields.find((f) => 'name' in f && f.name === 'status');
    if (status && 'options' in status) {
      const values = (status.options as Array<{ value: string }>).map((o) => o.value);
      expect(values).toEqual([
        'suggested',
        'approved',
        'dismissed',
        'in_progress',
        'completed',
        'failed',
      ]);
    }
  });

  it('does not enable versions/drafts (status field is the workflow)', () => {
    // Adding `versions: { drafts: true }` would create a `_status` enum
    // that collides with the `status` field's enum. The status field already
    // models the workflow (suggested → approved → in_progress → completed).
    expect(ContentBriefs.versions).toBeUndefined();
  });
});
