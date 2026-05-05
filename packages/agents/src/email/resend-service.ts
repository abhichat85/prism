import { z } from 'zod';

export const SendEmailPayload = z.object({
  from: z.string(),
  to: z.array(z.string().email()),
  subject: z.string(),
  html: z.string(),
  replyTo: z.string().email().optional(),
  headers: z.record(z.string()).optional(),
});
export type SendEmailPayload = z.infer<typeof SendEmailPayload>;

export interface SendResult {
  id: string;
  success: boolean;
}

export interface ResendServiceConfig {
  apiKey: string;
  fromEmail: string;
  fromName?: string;
  replyTo?: string;
}

/**
 * Thin wrapper around Resend's API.
 * Does not import the Resend SDK — uses fetch for zero-dep simplicity.
 */
export class ResendService {
  private apiKey: string;
  private fromEmail: string;
  private fromName: string;
  private replyTo?: string;

  constructor(config: ResendServiceConfig) {
    this.apiKey = config.apiKey;
    this.fromEmail = config.fromEmail;
    this.fromName = config.fromName ?? 'PRISM';
    this.replyTo = config.replyTo;
  }

  get from(): string {
    return `${this.fromName} <${this.fromEmail}>`;
  }

  async send(payload: SendEmailPayload): Promise<SendResult> {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: payload.from,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        reply_to: payload.replyTo ?? this.replyTo,
        headers: payload.headers,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Resend API error (${response.status}): ${error}`);
    }

    const data = (await response.json()) as { id: string };
    return { id: data.id, success: true };
  }

  async sendBatch(
    recipients: string[],
    subject: string,
    html: string,
    options?: { batchSize?: number; unsubscribeUrl?: string },
  ): Promise<{ sent: number; failed: number; ids: string[] }> {
    const batchSize = options?.batchSize ?? 100;
    const ids: string[] = [];
    let failed = 0;

    for (let i = 0; i < recipients.length; i += batchSize) {
      const batch = recipients.slice(i, i + batchSize);
      try {
        const result = await this.send({
          from: this.from,
          to: batch,
          subject,
          html: options?.unsubscribeUrl
            ? `${html}<p style="font-size:12px;color:#666;margin-top:40px;"><a href="${options.unsubscribeUrl}">Unsubscribe</a></p>`
            : html,
          headers: options?.unsubscribeUrl
            ? { 'List-Unsubscribe': `<${options.unsubscribeUrl}>` }
            : undefined,
        });
        ids.push(result.id);
      } catch {
        failed += batch.length;
      }
    }

    return { sent: recipients.length - failed, failed, ids };
  }
}
