import type { LanguageModel } from 'ai';
import { createAnthropicModel } from './anthropic';
import { createGoogleModel } from './google';
import { createMistralModel } from './mistral';
import { createOllamaModel } from './ollama';
import { createOpenAIModel } from './openai';
import { resolveAgentConfig } from './resolve';
import type { AgentConfigMap, AgentName } from './types';

export { resolveAgentConfig } from './resolve';
export { HARDCODED_DEFAULTS } from './defaults';
export type {
  AgentConfigMap,
  AgentModelConfig,
  AgentName,
  ProviderName,
} from './types';
export { AGENT_NAMES } from './types';

export function getModelForAgent(
  agent: AgentName,
  tenantConfig: AgentConfigMap | null | undefined,
): LanguageModel {
  const config = resolveAgentConfig(agent, tenantConfig);
  switch (config.provider) {
    case 'anthropic':
      return createAnthropicModel(config);
    case 'openai':
      return createOpenAIModel(config);
    case 'ollama':
      return createOllamaModel(config);
    case 'google':
      return createGoogleModel(config);
    case 'mistral':
      return createMistralModel(config);
    default:
      // Unknown provider strings → treated as OpenAI-compatible (Groq, Together, Fireworks, vLLM, ...)
      return createOpenAIModel(config);
  }
}
