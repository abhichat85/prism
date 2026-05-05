import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'status', 'source', 'subscribedAt'],
    description: 'Newsletter subscribers per tenant.',
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: tenantScopedWrite,
  },
  indexes: [
    { fields: { email: 1, tenant: 1 }, options: { unique: true } },
  ],
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'active',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Unsubscribed', value: 'unsubscribed' },
        { label: 'Bounced', value: 'bounced' },
      ],
    },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'manual',
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'Import', value: 'import' },
        { label: 'Embed Form', value: 'embed' },
        { label: 'API', value: 'api' },
      ],
    },
    {
      name: 'bounceType',
      type: 'select',
      options: [
        { label: 'Hard', value: 'hard' },
        { label: 'Soft', value: 'soft' },
      ],
      admin: {
        condition: (data) => data?.status === 'bounced',
      },
    },
    {
      name: 'subscribedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'unsubscribedAt',
      type: 'date',
      admin: {
        condition: (data) => data?.status === 'unsubscribed',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
  ],
};
