import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const HeadlineVariantSchema = z.object({
  style: z.enum(['curiosity', 'data-led', 'how-to', 'question', 'bold']),
  headline: z.string().max(100),
  score: z.number().min(0).max(100),
});

const HeadlineSchema = z.object({
  variants: z.array(HeadlineVariantSchema).length(5),
});

export interface HeadlineOutput {
  title: string;
  alternatives: string[];
  scoreBreakdown: Record<string, number>;
}

export interface HeadlineInput {
  body: unknown;
  keywords: string[];
}

const SYSTEM_PROMPT = `Generate exactly 5 headline variants for an article in these styles:
1. curiosity (open loop), 2. data-led (lead with a number), 3. how-to (actionable),
4. question (provocative), 5. bold (claim/contrarian).
Score each 0-100 on click-worthiness x keyword density x length appeal. Return all 5.`;

export const headlineAgent: Agent<HeadlineInput, HeadlineOutput> = {
  name: 'headline',
  async run(input, ctx) {
    const model = getModelForAgent('headline', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: HeadlineSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Keywords: ${input.keywords.join(', ') || '(none)'}`,
        '',
        `Article body excerpt:\n${JSON.stringify(input.body).slice(0, 4000)}`,
      ].join('\n'),
    });

    const sorted = [...result.object.variants].sort((a, b) => b.score - a.score);
    const winner = sorted[0];
    if (!winner) throw new Error('headlineAgent: no variants returned');

    const scoreBreakdown: Record<string, number> = {};
    for (const v of result.object.variants) scoreBreakdown[v.style] = v.score;

    return {
      output: {
        title: winner.headline,
        alternatives: sorted.slice(1).map((v) => v.headline),
        scoreBreakdown,
      },
      preview: `Picked: "${winner.headline}" (${winner.style}, ${winner.score}/100)`,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
