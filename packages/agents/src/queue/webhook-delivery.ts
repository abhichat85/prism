import { z } from 'zod';
import { createHmac, randomUUID } from 'node:crypto';

export const WebhookDeliveryPayload = z.object({
  webhookUrl: z.string().url(),
  webhookSecret: z.string(),
  event: z.string(),
  body: z.string(),
  collectionSlug: z.string(),
  docId: z.string(),
  tenantSlug: z.string(),
  attempt: z.number().default(1),
});
export type WebhookDeliveryPayload = z.infer<typeof WebhookDeliveryPayload>;

export const WEBHOOK_MAX_ATTEMPTS = 3;
export const WEBHOOK_BACKOFF_BASE_MS = 5000;

export interface WebhookDeliveryResult {
  success: boolean;
  statusCode?: number;
  error?: string;
  attempt: number;
}

/**
 * Execute a webhook delivery attempt.
 * Returns the result — retry logic is handled by the queue handler.
 */
export async function executeWebhookDelivery(
  data: WebhookDeliveryPayload,
): Promise<WebhookDeliveryResult> {
  const signature = `sha256=${createHmac('sha256', data.webhookSecret).update(data.body).digest('hex')}`;
  const deliveryId = randomUUID();

  try {
    const response = await fetch(data.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-prism-signature': signature,
        'x-prism-event': data.event,
        'x-prism-delivery': deliveryId,
      },
      body: data.body,
      signal: AbortSignal.timeout(10_000),
    });

    return {
      success: response.ok,
      statusCode: response.status,
      attempt: data.attempt,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unknown error',
      attempt: data.attempt,
    };
  }
}

/**
 * Calculate backoff delay for retry in milliseconds.
 * Exponential: 5s, 20s, 45s
 */
export function getRetryDelay(attempt: number): number {
  return WEBHOOK_BACKOFF_BASE_MS * attempt * attempt;
}
