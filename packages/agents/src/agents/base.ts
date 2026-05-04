import type { Payload } from 'payload';
import type { AgentConfigMap, AgentName } from '../providers/types';

export interface AgentContext {
  tenantId: string;
  tenantConfig: AgentConfigMap | null;
  payload: Payload;
  jobId: string;
}

export interface AgentResult<Output> {
  output: Output;
  preview: string;
  tokensIn: number;
  tokensOut: number;
  model: string;
}

export interface Agent<Input, Output> {
  name: AgentName;
  run(input: Input, ctx: AgentContext): Promise<AgentResult<Output>>;
}

const PREVIEW_MAX = 500;

export function previewOf(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.slice(0, PREVIEW_MAX);
  try {
    const json = JSON.stringify(value);
    return json.slice(0, PREVIEW_MAX);
  } catch {
    return String(value).slice(0, PREVIEW_MAX);
  }
}

interface RawAgentReturn<Output> {
  output: Output;
  tokensIn: number;
  tokensOut: number;
  model: string;
}

export async function runWithTelemetry<Output>(
  _name: AgentName,
  ctx: AgentContext,
  fn: (ctx: AgentContext) => Promise<RawAgentReturn<Output>>,
): Promise<AgentResult<Output>> {
  const raw = await fn(ctx);
  return {
    output: raw.output,
    preview: previewOf(raw.output),
    tokensIn: raw.tokensIn,
    tokensOut: raw.tokensOut,
    model: raw.model,
  };
}
