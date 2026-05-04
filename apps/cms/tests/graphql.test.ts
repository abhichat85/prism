import { describe, expect, it } from 'vitest';

const ENDPOINT = process.env.GRAPHQL_ENDPOINT || 'http://localhost:3000/api/graphql';

// Probe the endpoint at import time. If the dev server isn't running, skip
// the suite cleanly instead of failing CI. To force-run these against a
// remote endpoint, set GRAPHQL_ENDPOINT and ensure it's reachable.
const isReachable = await fetch(ENDPOINT, { method: 'HEAD' })
  .then(() => true)
  .catch(() => false);

const describeIntegration = isReachable ? describe : describe.skip;

describeIntegration('GraphQL API smoke tests', () => {
  it('exposes the Tenants query', async () => {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          query {
            Tenants(limit: 1) {
              docs {
                id
                slug
                name
              }
              totalDocs
            }
          }
        `,
      }),
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { data?: { Tenants: unknown }; errors?: unknown };
    expect(json.errors).toBeUndefined();
    expect(json.data?.Tenants).toHaveProperty('docs');
    expect(json.data?.Tenants).toHaveProperty('totalDocs');
  });

  it('exposes the Tags query', async () => {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query { Tags(limit: 1) { docs { id label slug } } }`,
      }),
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { errors?: unknown };
    expect(json.errors).toBeUndefined();
  });

  it('exposes the allMedia query', async () => {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query { allMedia(limit: 1) { docs { id altText filename } } }`,
      }),
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { errors?: unknown };
    expect(json.errors).toBeUndefined();
  });
});
