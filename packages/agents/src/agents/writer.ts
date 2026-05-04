import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

// Lexical text node
const TextNode = z.object({
  type: z.literal('text'),
  version: z.number().default(1),
  format: z.number().default(0),
  detail: z.number().default(0),
  mode: z.string().default('normal'),
  style: z.string().default(''),
  text: z.string(),
});

// Lexical container node (paragraph, heading, list, listitem)
const ContainerNode: z.ZodType<unknown> = z.lazy(() =>
  z.object({
    type: z.string(),
    version: z.number().default(1),
    format: z.union([z.string(), z.number()]).default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    tag: z.string().optional(),
    children: z.array(z.union([TextNode, ContainerNode])),
  }),
);

const LexicalBody = z.object({
  root: z.object({
    type: z.literal('root'),
    version: z.number().default(1),
    format: z.string().default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    children: z.array(ContainerNode),
  }),
});

const WriterSchema = z.object({
  body: LexicalBody,
  excerpt: z.string().max(160),
});

export type WriterOutput = z.infer<typeof WriterSchema>;

export interface WriterInput {
  brief: {
    topic: string;
    targetAudience: string;
    keywords: string[];
    tone: 'professional' | 'conversational' | 'technical' | 'storytelling';
    outline: unknown;
  };
  research: { findings: unknown[]; sources: string[]; summary: string };
}

const TONE_GUIDE: Record<WriterInput['brief']['tone'], string> = {
  professional: 'Crisp, authoritative, third-person. 800-1200 words.',
  conversational: 'Warm, second-person, light humor. 600-1000 words.',
  technical: 'Precise, code-heavy, jargon allowed. 1000-1500 words.',
  storytelling: 'Narrative arcs, vivid details, scenes. 1200-1800 words.',
};

const SYSTEM_PROMPT = `You are an expert content writer producing publication-ready drafts.
Output a Lexical editor JSON state with proper structure: H2/H3 headings, paragraphs, lists.
Always include 3-5 H2 sections. Keep paragraphs scannable (2-4 sentences).`;

function buildPrompt(input: WriterInput): string {
  return [
    `Topic: ${input.brief.topic}`,
    `Audience: ${input.brief.targetAudience}`,
    `Keywords (use naturally): ${input.brief.keywords.join(', ') || '(none)'}`,
    `Tone: ${input.brief.tone} — ${TONE_GUIDE[input.brief.tone]}`,
    `Research summary: ${input.research.summary}`,
    `Sources to cite where appropriate: ${input.research.sources.slice(0, 5).join(', ')}`,
    '',
    'Write the article and a 160-char excerpt.',
  ].join('\n');
}

export const writerAgent: Agent<WriterInput, WriterOutput> = {
  name: 'writer',
  async run(input, ctx) {
    const model = getModelForAgent('writer', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: WriterSchema,
      system: SYSTEM_PROMPT,
      prompt: buildPrompt(input),
    });
    return {
      output: result.object,
      preview: result.object.excerpt,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
