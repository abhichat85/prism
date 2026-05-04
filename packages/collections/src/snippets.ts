import { defineContentCollection } from './content-collection';
import { slugField } from './fields/slug';

export const Snippets = defineContentCollection({
  slug: 'snippets',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'language', 'reviewStatus', '_status'],
    description: 'Reusable code blocks for embedding in posts or standalone reference.',
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'language',
      type: 'select',
      required: true,
      defaultValue: 'typescript',
      options: [
        { label: 'TypeScript', value: 'typescript' },
        { label: 'JavaScript', value: 'javascript' },
        { label: 'Python', value: 'python' },
        { label: 'Bash', value: 'bash' },
        { label: 'JSON', value: 'json' },
        { label: 'YAML', value: 'yaml' },
        { label: 'Go', value: 'go' },
        { label: 'Rust', value: 'rust' },
        { label: 'Other', value: 'other' },
      ],
    },
    {
      name: 'code',
      type: 'code',
      required: true,
      admin: { description: 'The snippet content.' },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: { description: 'What this snippet does.' },
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
  ],
});
