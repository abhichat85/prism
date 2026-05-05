import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

export const Distributions: CollectionConfig = {
  slug: 'distributions',
  admin: {
    useAsTitle: 'platform',
    defaultColumns: ['sourcePost', 'platform', 'status', 'scheduledAt', 'publishedAt'],
    description: 'Social media distribution outputs from the Repurpose pipeline.',
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: tenantScopedWrite,
  },
  fields: [
    {
      name: 'sourcePost',
      type: 'relationship',
      relationTo: 'posts',
      required: true,
      index: true,
    },
    {
      name: 'platform',
      type: 'select',
      required: true,
      options: [
        { label: 'LinkedIn', value: 'linkedin' },
        { label: 'Twitter/X', value: 'twitter' },
        { label: 'Bluesky', value: 'bluesky' },
        { label: 'Mastodon', value: 'mastodon' },
      ],
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
      admin: { description: 'Full post text for the target platform.' },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Scheduled', value: 'scheduled' },
        { label: 'Published', value: 'published' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    {
      name: 'scheduledAt',
      type: 'date',
      admin: {
        description: 'When to auto-post (null = manual only).',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'Actual time the post went live on the platform.',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'externalId',
      type: 'text',
      admin: {
        readOnly: true,
        description: "Platform's post ID after publishing.",
      },
    },
    {
      name: 'externalUrl',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'Direct URL to the published post on the platform.',
      },
    },
    {
      name: 'errorMessage',
      type: 'textarea',
      admin: {
        readOnly: true,
        condition: (data) => data?.status === 'failed',
        description: 'Error details if distribution failed.',
      },
    },
  ],
};
