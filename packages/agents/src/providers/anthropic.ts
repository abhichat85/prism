import { createAnthropic } from '@ai-sdk/anthropic';
import type { LanguageModel } from 'ai';
import type { AgentModelConfig } from './types';

export function createAnthropicModel(config: AgentModelConfig): LanguageModel {
  const provider = createAnthropic({ apiKey: config.apiKey });
  return provider(config.model);
}
