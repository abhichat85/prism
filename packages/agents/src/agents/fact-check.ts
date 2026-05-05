import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const FactFlagSchema = z.object({
  claim: z.string(),
  severity: z.enum(['unsupported', 'vague', 'contradicted', 'outdated']),
  suggestion: z.string(),
});

const FactCheckSchema = z.object({
  flags: z.array(FactFlagSchema),
});

export type FactFlag = z.infer<typeof FactFlagSchema>;

export interface FactCheckOutput {
  body: unknown;
  flags: FactFlag[];
}

export interface FactCheckInput {
  body: unknown;
  research: { findings: unknown[]; sources: string[]; summary: string };
}

const SYSTEM_PROMPT = `You are a fact-checker. Compare an article's specific claims against research findings.
Flag claims that are unsupported, vague, contradicted, or outdated. Don't flag opinions or stylistic choices.
Return ONLY the flags — do not modify the body.`;

export const factCheckAgent: Agent<FactCheckInput, FactCheckOutput> = {
  name: 'factCheck',
  async run(input, ctx) {
    const model = getModelForAgent('factCheck', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: FactCheckSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Research findings (use as ground truth):\n${JSON.stringify(input.research.findings).slice(0, 4000)}`,
        '',
        `Article body to check:\n${JSON.stringify(input.body).slice(0, 8000)}`,
      ].join('\n'),
    });

    const flags = result.object.flags;
    const preview =
      flags.length === 0
        ? 'No flags — all claims supported by research.'
        : flags
            .map((f) => `[${f.severity}] ${f.claim}`)
            .join('\n')
            .slice(0, 500);

    return {
      output: { body: input.body, flags },
      preview,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
