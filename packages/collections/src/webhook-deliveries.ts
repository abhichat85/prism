import type { CollectionConfig } from 'payload';

const isAdmin = ({ req }: { req: { user?: unknown } }) =>
  Boolean(req.user && (req.user as { role?: string }).role === 'admin');

/**
 * Immutable log of every webhook delivery attempt.
 * Created only by the dispatcher hook (via overrideAccess).
 * Read by admins only.
 */
export const WebhookDeliveries: CollectionConfig = {
  slug: 'webhook-deliveries',
  admin: {
    useAsTitle: 'event',
    defaultColumns: ['event', 'status', 'responseCode', 'deliveredAt'],
    group: 'Distribution',
    description: 'Audit log of webhook delivery attempts.',
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'webhook',
      type: 'relationship',
      relationTo: 'webhooks',
      required: true,
      index: true,
    },
    { name: 'event', type: 'text', required: true },
    { name: 'payloadJson', type: 'json' },
    {
      name: 'status',
      type: 'select',
      required: true,
      options: [
        { label: 'Delivered', value: 'delivered' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    { name: 'responseCode', type: 'number' },
    { name: 'responseBody', type: 'textarea' },
    { name: 'error', type: 'text' },
    {
      name: 'deliveredAt',
      type: 'date',
      required: true,
      index: true,
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
};
