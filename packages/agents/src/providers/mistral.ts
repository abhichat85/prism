import { createMistral } from '@ai-sdk/mistral';
import type { LanguageModel } from 'ai';
import type { AgentModelConfig } from './types';

export function createMistralModel(config: AgentModelConfig): LanguageModel {
  const provider = createMistral({ apiKey: config.apiKey });
  return provider(config.model);
}
