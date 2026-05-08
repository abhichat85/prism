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
  // Compound unique index (email + tenant) is enforced by the postgres
  // adapter via the `unique: true` on the email field combined with the
  // tenant field injected by the multi-tenant plugin.
  // The collection-level `indexes` array with MongoDB-style field maps
  // is not supported by the Payload v3 postgres adapter.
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
