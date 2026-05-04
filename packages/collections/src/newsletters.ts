import { defineContentCollection } from './content-collection';
import { richTextBodyEditor } from './editor/rich-text-body';
import { slugField } from './fields/slug';

export const Newsletters = defineContentCollection({
  slug: 'newsletters',
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'reviewStatus', '_status', 'sentAt', 'publishedAt'],
    description: 'Email newsletter content. Sent via external provider in Phase 4.',
  },
  fields: [
    { name: 'subject', type: 'text', required: true },
    slugField(),
    {
      name: 'preheader',
      type: 'text',
      maxLength: 150,
      admin: { description: 'Email preview text shown in inbox (max 150 chars).' },
    },
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: richTextBodyEditor(),
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'authors',
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
    {
      name: 'sentAt',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'Set when email is dispatched (Phase 4).',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'recipientCount',
      type: 'number',
      admin: {
        readOnly: true,
        description: 'Set by email provider callback (Phase 4).',
      },
    },
  ],
});
