import { describe, expect, it } from 'vitest';
import { richTextBodyEditor } from './rich-text-body';

describe('richTextBodyEditor', () => {
  it('returns a function (Lexical editor provider)', () => {
    const editor = richTextBodyEditor();
    expect(editor).toBeTypeOf('function');
  });
});
