import { describe, expect, it, vi } from 'vitest';

const generateImageMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, experimental_generateImage: (a: unknown) => generateImageMock(a) };
});
vi.mock('../providers', () => ({
  resolveAgentConfig: vi.fn(() => ({ provider: 'openai', model: 'dall-e-3' })),
}));

const openaiImageMock = vi.fn(() => ({ modelId: 'dall-e-3' }));
vi.mock('@ai-sdk/openai', () => ({
  createOpenAI: () => ({ image: openaiImageMock }),
}));

import { imageAgent } from './image';

function fakePayload() {
  const create = vi.fn().mockResolvedValue({ id: 'media-1' });
  return { payload: { create } as never, create };
}

describe('imageAgent', () => {
  it('generates an image, uploads to Media, returns mediaId', async () => {
    generateImageMock.mockResolvedValue({
      image: { uint8Array: new Uint8Array([0xff, 0xd8, 0xff]), mimeType: 'image/png' },
    });
    const { payload, create } = fakePayload();
    const result = await imageAgent.run(
      { topic: 'AI agents', body: 'About AI agents.', imageStylePrompt: 'flat illustration' },
      { tenantId: 't1', tenantConfig: null, payload, jobId: 'j1' },
    );
    expect(result.output.mediaId).toBe('media-1');
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'media',
        data: expect.objectContaining({
          aiGenerated: true,
          prompt: expect.stringContaining('AI agents'),
        }),
        file: expect.objectContaining({ mimetype: 'image/png' }),
      }),
    );
  });

  it('throws on image generation failure', async () => {
    generateImageMock.mockRejectedValueOnce(new Error('OpenAI 503'));
    const { payload } = fakePayload();
    await expect(
      imageAgent.run(
        { topic: 't', body: 'b', imageStylePrompt: '' },
        { tenantId: 't1', tenantConfig: null, payload, jobId: 'j1' },
      ),
    ).rejects.toThrow('OpenAI 503');
  });
});
