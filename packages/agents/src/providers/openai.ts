import { createOpenAI } from '@ai-sdk/openai';
import type { LanguageModel } from 'ai';
import type { AgentModelConfig } from './types';

export function createOpenAIModel(config: AgentModelConfig): LanguageModel {
  const provider = createOpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseURL,
  });
  return provider(config.model);
}
