import type { CollectionConfig } from 'payload';

/**
 * Minimal tenants collection so the multi-tenant plugin can boot in Block 1.
 * Block 2 will add slug-based routing, branding, ownership, and per-tenant
 * configuration. Keep changes here surgical until then.
 */
export const Tenants: CollectionConfig = {
  slug: 'tenants',
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
  ],
};
