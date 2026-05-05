import { describe, expect, it } from 'vitest';
import { validateExternalUrl, SSRFError } from './url-validator';

describe('validateExternalUrl', () => {
  it('allows valid external HTTPS URLs', () => {
    const url = validateExternalUrl('https://competitor.com/blog');
    expect(url.hostname).toBe('competitor.com');
  });

  it('allows valid external HTTP URLs', () => {
    const url = validateExternalUrl('http://example.com/posts');
    expect(url.hostname).toBe('example.com');
  });

  it('blocks localhost', () => {
    expect(() => validateExternalUrl('http://localhost:3000/api')).toThrow(SSRFError);
  });

  it('blocks 127.0.0.1', () => {
    expect(() => validateExternalUrl('http://127.0.0.1/admin')).toThrow(SSRFError);
  });

  it('blocks 10.x.x.x (private)', () => {
    expect(() => validateExternalUrl('http://10.0.0.1/internal')).toThrow(SSRFError);
  });

  it('blocks 172.16-31.x.x (private)', () => {
    expect(() => validateExternalUrl('http://172.16.0.1/admin')).toThrow(SSRFError);
    expect(() => validateExternalUrl('http://172.31.255.255/x')).toThrow(SSRFError);
  });

  it('allows 172.32.x.x (not private)', () => {
    const url = validateExternalUrl('http://172.32.0.1/ok');
    expect(url.hostname).toBe('172.32.0.1');
  });

  it('blocks 192.168.x.x (private)', () => {
    expect(() => validateExternalUrl('http://192.168.1.1/router')).toThrow(SSRFError);
  });

  it('blocks AWS metadata endpoint', () => {
    expect(() => validateExternalUrl('http://169.254.169.254/latest/meta-data')).toThrow(SSRFError);
  });

  it('blocks link-local 169.254.x.x', () => {
    expect(() => validateExternalUrl('http://169.254.1.1/x')).toThrow(SSRFError);
  });

  it('blocks non-http protocols (ftp)', () => {
    expect(() => validateExternalUrl('ftp://competitor.com/files')).toThrow(SSRFError);
  });

  it('blocks file:// protocol', () => {
    expect(() => validateExternalUrl('file:///etc/passwd')).toThrow(SSRFError);
  });

  it('blocks invalid URLs', () => {
    expect(() => validateExternalUrl('not-a-url')).toThrow(SSRFError);
  });

  it('blocks Google metadata internal hostname', () => {
    expect(() => validateExternalUrl('http://metadata.google.internal/computeMetadata')).toThrow(SSRFError);
  });

  it('blocks IPv6 loopback', () => {
    expect(() => validateExternalUrl('http://[::1]/admin')).toThrow(SSRFError);
  });
});
