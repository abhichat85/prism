import type { Payload } from 'payload';
import { runContentPipeline } from '../../pipelines/content-pipeline';
import { runRepurposePipeline } from '../../pipelines/repurpose-pipeline';
import { runTranslatePipeline } from '../../pipelines/translate-pipeline';
import type {
  ContentPipelinePayload,
  RepurposePipelinePayload,
  TranslatePipelinePayload,
} from '../jobs';

export async function handleContentPipeline(args: {
  payload: Payload;
  data: ContentPipelinePayload;
}): Promise<void> {
  await runContentPipeline({ payload: args.payload, agentJobId: args.data.agentJobId });
}

export async function handleRepurposePipeline(args: {
  payload: Payload;
  data: RepurposePipelinePayload;
}): Promise<void> {
  await runRepurposePipeline({ payload: args.payload, agentJobId: args.data.agentJobId });
}

export async function handleTranslatePipeline(args: {
  payload: Payload;
  data: TranslatePipelinePayload & { languages?: string[] };
}): Promise<void> {
  await runTranslatePipeline({
    payload: args.payload,
    agentJobId: args.data.agentJobId,
    languages: args.data.languages,
  });
}
