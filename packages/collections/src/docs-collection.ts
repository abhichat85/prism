import { defineContentCollection } from './content-collection';
import { richTextBodyEditor } from './editor/rich-text-body';
import { slugField } from './fields/slug';

export const DocsCollection = defineContentCollection({
  slug: 'docs',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'section', 'order', 'versionTag', '_status'],
    description: 'Technical documentation with section ordering.',
  },
  includeReviewStatus: false,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: richTextBodyEditor(),
    },
    {
      name: 'section',
      type: 'text',
      admin: { description: 'Grouping label (e.g. "Getting Started", "API Reference").' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: { description: 'Sort position within section.' },
    },
    {
      name: 'versionTag',
      type: 'text',
      admin: { description: 'Documentation version (e.g. "v2.1").' },
    },
  ],
});
