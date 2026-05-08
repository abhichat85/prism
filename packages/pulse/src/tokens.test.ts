import { describe, expect, it } from 'vitest';
import { surface, accent, text, semantic } from './tokens';

describe('Pulse tokens', () => {
  it('surface scale uses 4/6/9/12/15 lightness', () => {
    expect(surface[0]).toBe('hsl(0 0% 4%)');
    expect(surface[1]).toBe('hsl(0 0% 6%)');
    expect(surface[2]).toBe('hsl(0 0% 9%)');
    expect(surface[3]).toBe('hsl(0 0% 12%)');
    expect(surface[4]).toBe('hsl(0 0% 15%)');
  });

  it('accent is Electric Indigo', () => {
    expect(accent.base).toBe('hsl(235 100% 65%)');
    expect(accent.glow).toBe('hsl(231 100% 74%)');
  });

  it('text scale has 4 steps from primary to disabled', () => {
    expect(text[1]).toBe('hsl(0 0% 95%)');
    expect(text[2]).toBe('hsl(220 9% 64%)');
    expect(text[3]).toBe('hsl(0 0% 40%)');
    expect(text[4]).toBe('hsl(0 0% 27%)');
  });

  it('semantic colors include success, warning, danger', () => {
    expect(semantic.success).toBe('hsl(142 71% 45%)');
    expect(semantic.warning).toBe('hsl(38 92% 50%)');
    expect(semantic.danger).toBe('hsl(0 84% 60%)');
  });
});
