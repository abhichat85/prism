/**
 * API key extraction and classification for the public PRISM REST/GraphQL API.
 *
 * Two key formats:
 * - `prk_*`   — read-only consumer key (issued via the Tenant config UI)
 * - `prag_*`  — write/agent operations key (issued via the Tenant config UI)
 *
 * Keys can be supplied as:
 * - `x-prism-api-key: <key>` header (preferred)
 * - `authorization: Bearer <key>` header (fallback for OAuth-style clients)
 */

export type ApiKeyType = 'read' | 'agent' | null;

const READ_PREFIX = 'prk_';
const AGENT_PREFIX = 'prag_';
const BEARER_PREFIX = 'Bearer ';

export const extractApiKey = (headers: Headers): string | null => {
  const direct = headers.get('x-prism-api-key');
  if (direct) return direct;

  const auth = headers.get('authorization');
  if (auth?.startsWith(BEARER_PREFIX)) {
    return auth.slice(BEARER_PREFIX.length).trim() || null;
  }

  return null;
};

export const classifyApiKey = (key: string | null): ApiKeyType => {
  if (!key) return null;
  if (key.startsWith(READ_PREFIX)) return 'read';
  if (key.startsWith(AGENT_PREFIX)) return 'agent';
  return null;
};
