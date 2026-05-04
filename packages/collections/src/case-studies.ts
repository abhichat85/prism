import { defineContentCollection } from './content-collection';
import { richTextBodyEditor } from './editor/rich-text-body';
import { slugField } from './fields/slug';

export const CaseStudies = defineContentCollection({
  slug: 'case-studies',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'client', 'reviewStatus', '_status', 'publishedAt'],
    description: 'Client success stories with structured metrics.',
  },
  includeSeoFields: true,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: richTextBodyEditor(),
    },
    { name: 'client', type: 'text', admin: { description: 'Client or company name.' } },
    { name: 'industry', type: 'text', admin: { description: 'Client industry.' } },
    {
      name: 'outcome',
      type: 'textarea',
      admin: { description: 'One-line result summary.' },
    },
    {
      name: 'metrics',
      type: 'array',
      admin: { description: 'Key results (e.g. "Revenue: +45%").' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        { name: 'unit', type: 'text', admin: { description: 'e.g. %, $, x' } },
      ],
    },
    {
      name: 'testimonial',
      type: 'group',
      admin: { description: 'Client testimonial quote.' },
      fields: [
        { name: 'quote', type: 'textarea' },
        { name: 'author', type: 'text', admin: { description: 'Person who gave the quote.' } },
        { name: 'role', type: 'text', admin: { description: 'Their role/title.' } },
        { name: 'avatar', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'relatedPosts',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      admin: { description: 'Blog posts related to this case study.' },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
  ],
});
