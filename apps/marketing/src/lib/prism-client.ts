import { createPrismClient, type PrismClient } from '@prism/core';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

const baseUrl = requireEnv('PRISM_BASE_URL');
const apiKey = requireEnv('PRISM_API_KEY');

/**
 * Singleton PRISM client used by server components for blog and case studies.
 * Uses the read-only `prk_*` API key configured for the marketing tenant.
 */
export const prism: PrismClient = createPrismClient({ baseUrl, apiKey });
