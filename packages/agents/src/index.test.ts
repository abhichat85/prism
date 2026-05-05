import { describe, expect, it } from 'vitest';
import * as agents from './index';

describe('@prism/agents barrel', () => {
  it('exports the worker + tick API', () => {
    expect(typeof agents.startWorker).toBe('function');
    expect(typeof agents.runTick).toBe('function');
    expect(agents.JOB_TYPES).toBeDefined();
  });

  it('exports trigger functions', () => {
    expect(typeof agents.triggerContentPipeline).toBe('function');
    expect(typeof agents.triggerRepurposePipeline).toBe('function');
    expect(typeof agents.triggerTranslatePipeline).toBe('function');
  });

  it('exports embeddings + strategy', () => {
    expect(typeof agents.indexDocument).toBe('function');
    expect(typeof agents.semanticSearch).toBe('function');
    expect(typeof agents.runStrategyScan).toBe('function');
  });
});
