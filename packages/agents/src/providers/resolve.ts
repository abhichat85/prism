import { HARDCODED_DEFAULTS } from './defaults';
import type { AgentConfigMap, AgentModelConfig, AgentName } from './types';

const envKey = (agent: AgentName): string => agent.toUpperCase();

export function resolveAgentConfig(
  agent: AgentName,
  tenantConfig: AgentConfigMap | null | undefined,
): AgentModelConfig {
  // 1. Per-tenant override
  const tenantOverride = tenantConfig?.[agent];
  if (tenantOverride) return tenantOverride;

  // 2. Environment variables (require both PROVIDER and MODEL)
  const prefix = `AGENT_${envKey(agent)}`;
  const envProvider = process.env[`${prefix}_PROVIDER`];
  const envModel = process.env[`${prefix}_MODEL`];
  if (envProvider && envModel) {
    const cfg: AgentModelConfig = { provider: envProvider, model: envModel };
    const baseURL = process.env[`${prefix}_BASE_URL`];
    const apiKey = process.env[`${prefix}_API_KEY`];
    if (baseURL) cfg.baseURL = baseURL;
    if (apiKey) cfg.apiKey = apiKey;
    return cfg;
  }

  // 3. Hardcoded fallback
  return HARDCODED_DEFAULTS[agent];
}
