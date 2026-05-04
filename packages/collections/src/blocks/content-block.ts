import type { Block } from 'payload';

export const ContentBlock: Block = {
  slug: 'contentSection',
  labels: { singular: 'Content', plural: 'Content Sections' },
  fields: [
    {
      name: 'body',
      type: 'richText',
      required: true,
    },
  ],
};
