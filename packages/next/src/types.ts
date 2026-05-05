import type { PrismClientOptions } from '@prism/core';

export interface PrismNextConfig {
  baseUrl: string;
  apiKey: string;
  revalidateSecret?: string;
  defaultRevalidate?: number | false;
}
