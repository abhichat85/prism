// Barrel export — populated as the package grows
export const PHASE_3_VERSION = '0.0.0';

// Worker / queue
export { startWorker } from './queue/worker';
export type { StartWorkerOptions } from './queue/worker';
export { runTick } from './queue/tick';
export { JOB_TYPES } from './queue/jobs';
export { createQueueClient } from './queue/client';

// Triggers
export {
  triggerContentPipeline,
  triggerRepurposePipeline,
  triggerTranslatePipeline,
} from './triggers';

// Embeddings
export { indexDocument } from './embeddings/index-document';
export { semanticSearch } from './embeddings/search';
export { generateEmbedding, EMBEDDING_DIMENSIONS } from './embeddings/generate';
export { extractTextFromLexical } from './embeddings/extract-text';

// Strategy
export { runStrategyScan } from './strategy/strategy-agent';
export { registerSchedules } from './queue/schedules';

// Provider config (used by tests + admin UI validation)
export {
  resolveAgentConfig,
  getModelForAgent,
  HARDCODED_DEFAULTS,
  AGENT_NAMES,
} from './providers';

// Public types
export type {
  AgentName,
  AgentModelConfig,
  AgentConfigMap,
  ProviderName,
  AgentJobStep,
  ContentPipelineResult,
  RepurposePipelineResult,
  TranslatePipelineResult,
  StrategyScanResult,
  TickResult,
} from './types';
