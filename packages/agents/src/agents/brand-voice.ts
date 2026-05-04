import { generateObject } from 'ai';
import { z } from 'zod';
import { extractTextFromLexical } from '../embeddings/extract-text';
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

const BrandVoiceSchema = z.object({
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
});

export type BrandVoiceOutput = z.infer<typeof BrandVoiceSchema>;

export interface BrandVoiceInput {
  body: unknown;
  brandVoice: unknown | null;
}

const SYSTEM_PROMPT = `You adjust an article's tone to match a brand voice rubric.
Apply the rubric to vocabulary, sentence rhythm, and persona. Don't change facts or structure.
Return only the revised Lexical body.`;

export const brandVoiceAgent: Agent<BrandVoiceInput, BrandVoiceOutput> = {
  name: 'brandVoice',
  async run(input, ctx) {
    const model = getModelForAgent('brandVoice', ctx.tenantConfig);
    const rubricText =
      extractTextFromLexical(input.brandVoice as never) ||
      '(no rubric — keep tone neutral and professional)';
    const result = await generateObject({
      model,
      schema: BrandVoiceSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Brand voice rubric:\n${rubricText.slice(0, 2000)}`,
        '',
        `Article body to revise:\n${JSON.stringify(input.body).slice(0, 12000)}`,
      ].join('\n'),
    });
    return {
      output: result.object,
      preview: 'Body revised to match brand voice.',
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
