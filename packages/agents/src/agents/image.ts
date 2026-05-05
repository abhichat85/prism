import { createOpenAI } from '@ai-sdk/openai';
import { experimental_generateImage as generateImage } from 'ai';
import { resolveAgentConfig } from '../providers';
import type { Agent } from './base';

export interface ImageInput {
  topic: string;
  body: string;
  imageStylePrompt: string;
}

export interface ImageOutput {
  mediaId: string | number;
  prompt: string;
  model: string;
}

function buildPrompt(input: ImageInput): string {
  const summary = input.body.slice(0, 400);
  const style = input.imageStylePrompt || 'modern editorial illustration, balanced composition';
  return `${input.topic}. ${summary}\nStyle: ${style}`;
}

export const imageAgent: Agent<ImageInput, ImageOutput> = {
  name: 'image',
  async run(input, ctx) {
    const config = resolveAgentConfig('image', ctx.tenantConfig);
    const provider = createOpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
    });

    const prompt = buildPrompt(input);
    const result = await generateImage({
      model: provider.image(config.model),
      prompt,
      size: '1792x1024',
      n: 1,
    });

    const img = result.image;
    const bytes = img.uint8Array;
    const mimetype = img.mimeType ?? 'image/png';
    const filename = `agent-${Date.now()}.${mimetype.split('/')[1] ?? 'png'}`;

    const created = await ctx.payload.create({
      collection: 'media',
      data: {
        altText: input.topic,
        aiGenerated: true,
        prompt,
        model: `${config.provider}/${config.model}`,
      },
      file: {
        data: Buffer.from(bytes),
        mimetype,
        name: filename,
        size: bytes.byteLength,
      },
    });

    return {
      output: {
        mediaId: (created as { id: string | number }).id,
        prompt,
        model: `${config.provider}/${config.model}`,
      },
      preview: `Generated ${filename} (${mimetype})`,
      tokensIn: 0,
      tokensOut: 0,
      model: `${config.provider}/${config.model}`,
    };
  },
};
