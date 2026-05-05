import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const LexicalNode: z.ZodType<unknown> = z.lazy(() =>
  z.object({
    type: z.string(),
    version: z.number().default(1),
    format: z.union([z.string(), z.number()]).default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    tag: z.string().optional(),
    text: z.string().optional(),
    detail: z.number().optional(),
    mode: z.string().optional(),
    style: z.string().optional(),
    children: z.array(LexicalNode).optional(),
  }),
);

const RepurposerSchema = z.object({
  linkedinPost: z.string().min(800).max(3000),
  twitterThread: z.array(z.string().max(280)).min(5).max(15),
  newsletterDraft: z.object({
    subject: z.string().max(80),
    preheader: z.string().max(150),
    body: z.object({
      root: z.object({
        type: z.literal('root'),
        version: z.number().default(1),
        format: z.string().default(''),
        indent: z.number().default(0),
        direction: z.string().default('ltr'),
        children: z.array(LexicalNode),
      }),
    }),
  }),
});

export type RepurposerOutput = z.infer<typeof RepurposerSchema>;

export interface RepurposerInput {
  post: { title: string; body: unknown };
}

const SYSTEM_PROMPT = `Repurpose a published article into three formats:

1. LinkedIn post (1200-1500 chars): hook → 3 insights → CTA. Conversational, line breaks for scannability.
2. Twitter/X thread: 8-12 tweets, each ≤280 chars, numbered "1/", "2/", etc.
3. Newsletter draft: subject ≤80 chars, preheader ≤150 chars, body in Lexical format
   (subject is a value-led summary; body is a casual recap with a "more in the post" CTA).`;

export const repurposerAgent: Agent<RepurposerInput, RepurposerOutput> = {
  name: 'repurposer',
  async run(input, ctx) {
    const model = getModelForAgent('repurposer', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: RepurposerSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Title: ${input.post.title}`,
        `Body: ${JSON.stringify(input.post.body).slice(0, 10000)}`,
      ].join('\n'),
    });
    return {
      output: result.object,
      preview: `LinkedIn (${result.object.linkedinPost.length} chars), Twitter (${result.object.twitterThread.length} tweets), Newsletter ("${result.object.newsletterDraft.subject}")`,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
