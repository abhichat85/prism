import { describe, expect, it } from 'vitest';
import { classifyApiKey, extractApiKey } from './api-key';

describe('extractApiKey', () => {
  it('reads from x-prism-api-key header', () => {
    const headers = new Headers({ 'x-prism-api-key': 'prk_abc' });
    expect(extractApiKey(headers)).toBe('prk_abc');
  });

  it('reads from authorization Bearer token', () => {
    const headers = new Headers({ authorization: 'Bearer prk_xyz' });
    expect(extractApiKey(headers)).toBe('prk_xyz');
  });

  it('prefers x-prism-api-key over authorization', () => {
    const headers = new Headers({
      'x-prism-api-key': 'prk_pref',
      authorization: 'Bearer prk_other',
    });
    expect(extractApiKey(headers)).toBe('prk_pref');
  });

  it('returns null when no key present', () => {
    expect(extractApiKey(new Headers())).toBeNull();
  });

  it('returns null for malformed authorization (no Bearer prefix)', () => {
    expect(extractApiKey(new Headers({ authorization: 'prk_xyz' }))).toBeNull();
  });
});

describe('classifyApiKey', () => {
  it('classifies prk_ prefix as read', () => {
    expect(classifyApiKey('prk_abc')).toBe('read');
  });

  it('classifies prag_ prefix as agent', () => {
    expect(classifyApiKey('prag_xyz')).toBe('agent');
  });

  it('returns null for unknown prefix', () => {
    expect(classifyApiKey('foo_abc')).toBeNull();
  });

  it('returns null for null input', () => {
    expect(classifyApiKey(null)).toBeNull();
  });
});
