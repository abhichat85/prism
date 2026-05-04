import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const ResearchSchema = z.object({
  findings: z.array(
    z.object({
      claim: z.string(),
      detail: z.string(),
      sources: z.array(z.string()),
    }),
  ),
  sources: z.array(z.string()),
  summary: z.string(),
});

export type ResearchOutput = z.infer<typeof ResearchSchema>;

export interface ResearchInput {
  brief: {
    topic: string;
    targetAudience: string;
    keywords: string[];
  };
}

const SYSTEM_PROMPT = `You are an expert content researcher. Given a topic, target audience, and keywords,
produce 5-10 well-supported findings with citations. Each finding should be a distinct, useful insight.
Provide a concise summary at the end.`;

function buildPrompt(brief: ResearchInput['brief']): string {
  return [
    `Topic: ${brief.topic}`,
    `Target audience: ${brief.targetAudience}`,
    `Keywords: ${brief.keywords.join(', ') || '(none)'}`,
    '',
    'Return well-cited findings (5-10), a deduplicated source list, and a 2-3 sentence summary.',
  ].join('\n');
}

export const researchAgent: Agent<ResearchInput, ResearchOutput> = {
  name: 'research',
  async run(input, ctx) {
    const model = getModelForAgent('research', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: ResearchSchema,
      system: SYSTEM_PROMPT,
      prompt: buildPrompt(input.brief),
    });
    return {
      output: result.object,
      preview: result.object.summary.slice(0, 500),
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `anthropic/${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
