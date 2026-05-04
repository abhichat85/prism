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

const LexicalBody = z.object({
  root: z.object({
    type: z.literal('root'),
    version: z.number().default(1),
    format: z.string().default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    children: z.array(LexicalNode),
  }),
});

const EditorSchema = z.object({
  body: LexicalBody,
  changes: z.array(z.string()),
});

export type EditorOutput = z.infer<typeof EditorSchema>;

export interface EditorInput {
  body: unknown;
}

const SYSTEM_PROMPT = `You are an editor improving an article. Look for redundancy, weak transitions,
passive voice, jargon. Return the revised Lexical body plus a bullet list of the substantive changes you made.
Preserve the structure (don't remove sections). Keep the writing crisp.`;

export const editorAgent: Agent<EditorInput, EditorOutput> = {
  name: 'editor',
  async run(input, ctx) {
    const model = getModelForAgent('editor', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: EditorSchema,
      system: SYSTEM_PROMPT,
      prompt: `Edit this article. Body: ${JSON.stringify(input.body).slice(0, 12000)}`,
    });
    return {
      output: result.object,
      preview: result.object.changes.join('\n').slice(0, 500),
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
