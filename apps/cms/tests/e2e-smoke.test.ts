import { describe, expect, it } from 'vitest';
import { createPrismClient } from '@prism/core';

const baseUrl = process.env.PRISM_BASE_URL || 'http://localhost:3000';
const apiKey = process.env.PRISM_API_KEY;

/**
 * End-to-end smoke test using the real @prism/core client against a live
 * CMS. Skipped unless PRISM_API_KEY is set — the client requires a tenant
 * apiKey (issued by creating a Tenant in the admin UI).
 *
 * Run: PRISM_API_KEY=prk_... pnpm test e2e-smoke
 */
describe.skipIf(!apiKey)('end-to-end smoke', () => {
  const client = createPrismClient({ baseUrl, apiKey: apiKey as string });

  it('lists tenants', async () => {
    const result = await client.tenants.list({ limit: 5 });
    expect(result).toHaveProperty('docs');
    expect(Array.isArray(result.docs)).toBe(true);
  });

  it('lists tags (may be empty)', async () => {
    const result = await client.tags.list({ limit: 5 });
    expect(result).toHaveProperty('docs');
  });

  it('lists media (may be empty)', async () => {
    const result = await client.media.list({ limit: 5 });
    expect(result).toHaveProperty('docs');
  });
});
