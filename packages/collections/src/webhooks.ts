import crypto from 'node:crypto';
import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

/**
 * Webhooks collection — operators register multiple endpoints per tenant,
 * each scoped to specific event types, each with its own HMAC secret.
 *
 * Tenant field is auto-injected by `multiTenantPlugin`.
 */
export const Webhooks: CollectionConfig = {
  slug: 'webhooks',
  admin: {
    useAsTitle: 'url',
    defaultColumns: ['url', 'events', 'enabled', 'lastStatus', 'lastDeliveredAt'],
    group: 'Distribution',
    description: 'Outbound webhooks fired on content events.',
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: tenantScopedWrite,
  },
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        if (operation === 'create' && !data.secret) {
          data.secret = crypto.randomBytes(32).toString('hex');
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
      validate: (val: unknown) => {
        if (typeof val !== 'string' || !val.trim()) return 'URL is required';
        try {
          const u = new URL(val);
          if (!['http:', 'https:'].includes(u.protocol)) return 'URL must be http(s)';
          return true;
        } catch {
          return 'Invalid URL';
        }
      },
    },
    {
      name: 'events',
      type: 'select',
      hasMany: true,
      required: true,
      options: [
        { label: 'Content published', value: 'content.published' },
        { label: 'Content updated', value: 'content.updated' },
        { label: 'Content deleted', value: 'content.deleted' },
      ],
      defaultValue: ['content.published'],
    },
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'description',
      type: 'text',
      admin: { description: 'Internal label, e.g. "Zapier production".' },
    },
    {
      name: 'secret',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'Auto-generated HMAC secret. Sent as x-prism-signature header (sha256=<hex>).',
      },
    },
    {
      name: 'lastDeliveredAt',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'lastStatus',
      type: 'text',
      admin: { readOnly: true, position: 'sidebar', description: 'Last delivery result (HTTP code or "error").' },
    },
  ],
};
