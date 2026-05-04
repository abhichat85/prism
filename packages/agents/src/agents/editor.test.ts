import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-sonnet-4-6' })),
}));

import { editorAgent } from './editor';

const minimalBody = {
  root: {
    type: 'root' as const,
    version: 1,
    format: '',
    indent: 0,
    direction: 'ltr',
    children: [
      {
        type: 'paragraph',
        version: 1,
        format: '',
        indent: 0,
        direction: 'ltr',
        children: [
          {
            type: 'text',
            version: 1,
            format: 0,
            detail: 0,
            mode: 'normal',
            style: '',
            text: 'Hello.',
          },
        ],
      },
    ],
  },
};

describe('editorAgent', () => {
  it('returns revised body and changes list', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        body: minimalBody,
        changes: ['Tightened intro', 'Removed passive voice in section 2'],
      },
      usage: { promptTokens: 200, completionTokens: 600 },
    });
    const result = await editorAgent.run(
      { body: minimalBody },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.changes).toHaveLength(2);
    expect(result.preview).toContain('Tightened');
    expect(result.tokensIn).toBe(200);
  });
});
