import type { AgentModelConfig, AgentName } from './types';

export const HARDCODED_DEFAULTS: Record<AgentName, AgentModelConfig> = {
  research:   { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  writer:     { provider: 'anthropic', model: 'claude-sonnet-4-6' },
  editor:     { provider: 'anthropic', model: 'claude-sonnet-4-6' },
  factCheck:  { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  brandVoice: { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  seo:        { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  headline:   { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  image:      { provider: 'openai',    model: 'dall-e-3'          },
  repurposer: { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  translator: { provider: 'anthropic', model: 'claude-haiku-4-5'  },
};
