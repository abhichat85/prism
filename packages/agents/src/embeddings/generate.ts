import { openai } from '@ai-sdk/openai';
import { embed } from 'ai';

const DEFAULT_MODEL = 'text-embedding-3-small';

export async function generateEmbedding(text: string): Promise<number[]> {
  const modelId = process.env.EMBEDDING_MODEL ?? DEFAULT_MODEL;
  const result = await embed({
    model: openai.embedding(modelId),
    value: text,
  });
  return result.embedding;
}

export const EMBEDDING_DIMENSIONS = 1536;
