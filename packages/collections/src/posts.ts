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
  ],
});
