import { createPrismClient, type PrismClient } from '@prism/core';

/**
 * Singleton PRISM client used by server components for blog and case studies.
 *
 * Uses fallback values when env vars are missing so that production builds
 * succeed in environments without runtime config (Vercel preview, CI). All
 * call sites wrap fetches in try/catch and degrade to empty results, so an
 * unconfigured client produces working but empty pages.
 */

const baseUrl = process.env.PRISM_BASE_URL ?? 'http://localhost:3000';
const apiKey = process.env.PRISM_API_KEY ?? 'prk_unconfigured';

if (!process.env.PRISM_BASE_URL || !process.env.PRISM_API_KEY) {
  // eslint-disable-next-line no-console
  console.warn(
    '[marketing] PRISM_BASE_URL or PRISM_API_KEY missing — PRISM-fetched pages will show empty states.',
  );
}

export const prism: PrismClient = createPrismClient({ baseUrl, apiKey });
