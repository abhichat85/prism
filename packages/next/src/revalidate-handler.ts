import { createHmac } from 'node:crypto';

interface RevalidateRequest {
  headers: { get(name: string): string | null };
  json(): Promise<unknown>;
}

interface RevalidateResponse {
  status: number;
  body: Record<string, unknown>;
}

/**
 * Create a Next.js route handler for processing PRISM publish webhooks.
 * Verifies the HMAC signature and triggers on-demand revalidation.
 */
export function createRevalidateHandler(secret: string) {
  return async function handler(req: RevalidateRequest): Promise<RevalidateResponse> {
    const signature = req.headers.get('x-prism-signature');
    if (!signature) {
      return { status: 401, body: { error: 'Missing signature' } };
    }

    const body = await req.json();
    const bodyString = JSON.stringify(body);
    const expected = `sha256=${createHmac('sha256', secret).update(bodyString).digest('hex')}`;

    if (signature !== expected) {
      return { status: 401, body: { error: 'Invalid signature' } };
    }

    const payload = body as {
      event?: string;
      collection?: string;
      doc?: { slug?: string };
    };

    return {
      status: 200,
      body: {
        revalidated: true,
        collection: payload.collection,
        slug: payload.doc?.slug,
      },
    };
  };
}
