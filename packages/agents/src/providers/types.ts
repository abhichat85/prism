export type AgentName =
  | 'research'
  | 'writer'
  | 'editor'
  | 'factCheck'
  | 'brandVoice'
  | 'seo'
  | 'headline'
  | 'image'
  | 'repurposer'
  | 'translator';

export const AGENT_NAMES: readonly AgentName[] = [
  'research',
  'writer',
  'editor',
  'factCheck',
  'brandVoice',
  'seo',
  'headline',
  'image',
  'repurposer',
  'translator',
] as const;

export type ProviderName =
  | 'anthropic'
  | 'openai'
  | 'ollama'
  | 'google'
  | 'mistral';

export interface AgentModelConfig {
  provider: ProviderName | string;
  model: string;
  baseURL?: string;
  apiKey?: string;
  maxTokens?: number;
  temperature?: number;
}

export type AgentConfigMap = Partial<Record<AgentName, AgentModelConfig>>;
