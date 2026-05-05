import { generateObject } from 'ai';
import { z } from 'zod';
import { semanticSearch } from '../embeddings/search';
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

const SeoSchema = z.object({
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
  seoTitle: z.string().max(70),
  seoDescription: z.string().max(160),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  internalLinks: z.array(
    z.object({
      docId: z.string(),
      anchor: z.string(),
    }),
  ),
});

export type SeoOutput = z.infer<typeof SeoSchema>;

export interface SeoInput {
  body: unknown;
  keywords: string[];
  topic: string;
}

const SYSTEM_PROMPT = `You optimize content for SEO. Adjust H2/H3 headings to include keywords naturally
(not stuffed). Generate seoTitle (<=70 chars), seoDescription (<=160 chars), slug (lowercase-hyphenated).
For internal linking, weave anchor text matching the supplied related docs into the body. Pick 3-5 of
the most relevant related docs.`;

export const seoAgent: Agent<SeoInput, SeoOutput> = {
  name: 'seo',
  async run(input, ctx) {
    const related = await semanticSearch({
      payload: ctx.payload,
      query: input.topic,
      tenantId: ctx.tenantId,
      limit: 5,
    });

    const model = getModelForAgent('seo', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: SeoSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Topic: ${input.topic}`,
        `Keywords: ${input.keywords.join(', ') || '(none)'}`,
        '',
        'Related published docs (for internal linking):',
        ...related.map(
          (r) => `- docId=${r.docId} (collection=${r.collection}): ${r.content.slice(0, 200)}`,
        ),
        '',
        `Body:\n${JSON.stringify(input.body).slice(0, 10000)}`,
      ].join('\n'),
    });

    return {
      output: result.object,
      preview: `${result.object.seoTitle} | slug: ${result.object.slug} | ${result.object.internalLinks.length} internal links`,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
