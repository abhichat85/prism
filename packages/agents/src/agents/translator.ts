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

const TranslatorSchema = z.object({
  translated: z.object({
    title: z.string(),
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
    excerpt: z.string(),
    seoTitle: z.string().max(70),
    seoDescription: z.string().max(160),
  }),
});

export type TranslatorOutput = z.infer<typeof TranslatorSchema>;

export interface TranslatorInput {
  post: {
    title: string;
    body: unknown;
    excerpt: string;
    seoTitle: string;
    seoDescription: string;
  };
  targetLanguage: string;
}

const LANGUAGE_NAMES: Record<string, string> = {
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  ja: 'Japanese',
  zh: 'Chinese (Simplified)',
  pt: 'Portuguese',
  it: 'Italian',
  nl: 'Dutch',
  ru: 'Russian',
  ko: 'Korean',
  ar: 'Arabic',
  hi: 'Hindi',
};

const SYSTEM_PROMPT = `You are a professional translator. Translate the structured fields of an article
to the target language. Preserve the Lexical body structure exactly — translate only the text contents
of text nodes. Adapt idioms naturally. Keep technical terms in English where appropriate.`;

export const translatorAgent: Agent<TranslatorInput, TranslatorOutput> = {
  name: 'translator',
  async run(input, ctx) {
    const model = getModelForAgent('translator', ctx.tenantConfig);
    const langName = LANGUAGE_NAMES[input.targetLanguage] ?? input.targetLanguage;

    const result = await generateObject({
      model,
      schema: TranslatorSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Target language: ${langName} (${input.targetLanguage})`,
        '',
        `Title: ${input.post.title}`,
        `Excerpt: ${input.post.excerpt}`,
        `SEO Title: ${input.post.seoTitle}`,
        `SEO Description: ${input.post.seoDescription}`,
        `Body: ${JSON.stringify(input.post.body).slice(0, 12000)}`,
      ].join('\n'),
    });

    return {
      output: result.object,
      preview: `Translated to ${input.targetLanguage}: "${result.object.translated.title}"`,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
