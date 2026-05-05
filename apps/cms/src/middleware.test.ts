import { describe, expect, it, vi } from 'vitest';

// Mock next/server
vi.mock('next/server', () => {
  const headers = new Map<string, string>();
  const mockResponse = {
    headers: { set: (k: string, v: string) => headers.set(k, v), get: (k: string) => headers.get(k) },
  };
  return {
    NextResponse: {
      next: () => ({ ...mockResponse, headers: new Map<string, string>() }),
      json: (body: unknown, init?: { status?: number }) => ({ body, status: init?.status }),
    },
  };
});

describe('middleware (unit-level logic)', () => {
  it('extractTenantSlugFromHostname is importable and functional', async () => {
    const { extractTenantSlugFromHostname } = await import('./lib/tenant-resolver');
    expect(extractTenantSlugFromHostname('test.example.com', 'example.com')).toBe('test');
  });
});
