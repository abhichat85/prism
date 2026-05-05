import { z } from 'zod';

export const JOB_TYPES = {
  CONTENT_PIPELINE: 'content-pipeline',
  REPURPOSE_PIPELINE: 'repurpose-pipeline',
  TRANSLATE_PIPELINE: 'translate-pipeline',
  EMBED_DOCUMENT: 'embed-document',
  STRATEGY_SCAN: 'strategy-scan',
  POST_DISTRIBUTION: 'post-distribution',
} as const;

export type JobName = (typeof JOB_TYPES)[keyof typeof JOB_TYPES];

export const ContentPipelinePayload = z.object({
  agentJobId: z.string(),
});
export type ContentPipelinePayload = z.infer<typeof ContentPipelinePayload>;

export const RepurposePipelinePayload = z.object({
  agentJobId: z.string(),
});
export type RepurposePipelinePayload = z.infer<typeof RepurposePipelinePayload>;

export const TranslatePipelinePayload = z.object({
  agentJobId: z.string(),
  languages: z.array(z.string()).optional(),
});
export type TranslatePipelinePayload = z.infer<typeof TranslatePipelinePayload>;

export const EmbedDocumentPayload = z.object({
  docId: z.string(),
  collection: z.string(),
  tenantId: z.string(),
});
export type EmbedDocumentPayload = z.infer<typeof EmbedDocumentPayload>;

export const StrategyScanPayload = z.object({
  tenantId: z.string(),
});
export type StrategyScanPayload = z.infer<typeof StrategyScanPayload>;

export const PostDistributionPayload = z.object({
  distributionId: z.string(),
});
export type PostDistributionPayload = z.infer<typeof PostDistributionPayload>;

export const PAYLOAD_SCHEMAS = {
  [JOB_TYPES.CONTENT_PIPELINE]: ContentPipelinePayload,
  [JOB_TYPES.REPURPOSE_PIPELINE]: RepurposePipelinePayload,
  [JOB_TYPES.TRANSLATE_PIPELINE]: TranslatePipelinePayload,
  [JOB_TYPES.EMBED_DOCUMENT]: EmbedDocumentPayload,
  [JOB_TYPES.STRATEGY_SCAN]: StrategyScanPayload,
  [JOB_TYPES.POST_DISTRIBUTION]: PostDistributionPayload,
} as const;
