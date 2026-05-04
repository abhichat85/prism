import type { LanguageModel } from 'ai';
import { createOllama } from 'ollama-ai-provider';
import type { AgentModelConfig } from './types';

export function createOllamaModel(config: AgentModelConfig): LanguageModel {
  const provider = createOllama({
    baseURL: config.baseURL ?? 'http://localhost:11434/api',
  });
  return provider(config.model);
}
