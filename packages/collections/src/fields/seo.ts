import type { Field } from 'payload';

export function seoFields(): Field[] {
  return [
    {
      type: 'collapsible',
      label: 'SEO',
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'seoTitle',
          type: 'text',
          maxLength: 70,
          admin: {
            description: 'Page title for search engines. Falls back to main title if empty.',
          },
        },
        {
          name: 'seoDescription',
          type: 'textarea',
          maxLength: 160,
          admin: {
            description: 'Meta description for search results. Falls back to excerpt if empty.',
          },
        },
        {
          name: 'canonicalUrl',
          type: 'text',
          admin: {
            description: 'External canonical URL if this content is originally published elsewhere.',
          },
        },
        {
          name: 'ogImage',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Open Graph image. Falls back to featured image if empty.',
          },
        },
      ],
    },
  ];
}
