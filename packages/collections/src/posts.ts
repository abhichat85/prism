import { defineContentCollection } from './content-collection';
import { richTextBodyEditor } from './editor/rich-text-body';
import { slugField } from './fields/slug';

export const Posts = defineContentCollection({
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'reviewStatus', '_status', 'publishedAt'],
    description: 'Blog articles with full SEO support.',
    components: {
      edit: {
        beforeDocumentControls: [
          '/components/admin/PostRepurposeTranslateActions',
        ],
      },
    },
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
    {
      name: 'excerpt',
      type: 'textarea',
      admin: {
        description: 'Short summary. Auto-generated from body if left empty.',
      },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
      required: true,
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'readingTime',
      type: 'number',
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Auto-calculated from body word count.',
      },
    },
    // --- Phase 5: A/B Headline Testing ---
    {
      name: 'headlineVariants',
      type: 'array',
      admin: {
        description: 'Alternative headlines from the Headline Agent for A/B testing.',
      },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'score', type: 'number', admin: { description: 'Agent self-score (0-100).' } },
        { name: 'isWinner', type: 'checkbox', defaultValue: false },
        { name: 'impressions', type: 'number', defaultValue: 0, admin: { readOnly: true } },
        { name: 'clicks', type: 'number', defaultValue: 0, admin: { readOnly: true } },
      ],
    },
    // --- Phase 5: Localization ---
    {
      name: 'locale',
      type: 'select',
      defaultValue: 'en',
      index: true,
      options: [
        { label: 'English', value: 'en' },
        { label: 'Spanish', value: 'es' },
        { label: 'French', value: 'fr' },
        { label: 'German', value: 'de' },
        { label: 'Japanese', value: 'ja' },
        { label: 'Portuguese', value: 'pt' },
        { label: 'Chinese', value: 'zh' },
        { label: 'Korean', value: 'ko' },
        { label: 'Italian', value: 'it' },
        { label: 'Dutch', value: 'nl' },
      ],
      admin: { description: 'ISO 639-1 language code for this document.' },
    },
    {
      name: 'translatedFrom',
      type: 'relationship',
      relationTo: 'posts',
      admin: {
        description: 'The original post this was translated from (set by Translator agent).',
      },
    },
  ],
});
