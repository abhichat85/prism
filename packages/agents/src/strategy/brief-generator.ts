import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { AgentConfigMap } from '../providers/types';
import type { ScoredGap } from './score';
import type { ScrapedCompetitor } from './scrape';

const BriefSchema = z.object({
  title: z.string().max(120),
  topic: z.string().max(400),
  keywords: z.array(z.string()).min(1).max(8),
  targetAudience: z.string(),
  tone: z.enum(['professional', 'conversational', 'technical', 'storytelling']),
  outlineH2s: z.array(z.string()).min(3).max(7),
});

export type GeneratedBriefShape = z.infer<typeof BriefSchema>;

export interface GeneratedBrief extends GeneratedBriefShape {
  tokensIn: number;
  tokensOut: number;
  model: string;
}

interface Args {
  gap: ScoredGap;
  scrapedCompetitors: ScrapedCompetitor[];
  tenantConfig: AgentConfigMap | null;
}

const SYSTEM_PROMPT = `You generate a content brief targeting a content gap. Produce a clear title,
a 2-3 sentence topic, 3-8 SEO keywords, target audience, tone, and 3-7 H2 outline points.
The result will be reviewed by a human before any pipeline runs.`;

export async function generateBrief(args: Args): Promise<GeneratedBrief> {
  const model = getModelForAgent('research', args.tenantConfig);

  const result = await generateObject({
    model,
    schema: BriefSchema,
    system: SYSTEM_PROMPT,
    prompt: [
      `Content gap: "${args.gap.topic}" (score: ${args.gap.gapScore.toFixed(2)})`,
      `Competitor frequency: ${args.gap.competitorFrequency}`,
      `Existing top-similarity: ${args.gap.topSimilarity.toFixed(2)} (lower means bigger gap)`,
      '',
      'Competitor coverage examples:',
      ...args.scrapedCompetitors.map(
        (c) => `- ${c.url} | ${c.title} | ${c.h1} | ${c.firstParagraph.slice(0, 200)}`,
      ),
      '',
      'Generate a brief.',
    ].join('\n'),
  });

  return {
    ...result.object,
    tokensIn: result.usage.promptTokens,
    tokensOut: result.usage.completionTokens,
    model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
  };
}
