import { createGoogleGenerativeAI } from '@ai-sdk/google';
import type { LanguageModel } from 'ai';
import type { AgentModelConfig } from './types';

export function createGoogleModel(config: AgentModelConfig): LanguageModel {
  const provider = createGoogleGenerativeAI({ apiKey: config.apiKey });
  return provider(config.model);
}
