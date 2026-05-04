import type { CollectionConfig } from 'payload';

/**
 * Minimal auth-enabled user collection so Payload can boot in Block 1.
 * Block 2 will extend this with role-based access, tenants, profile fields,
 * and per-tenant scoping. Keep changes here surgical until then.
 */
export const Authors: CollectionConfig = {
  slug: 'authors',
  auth: true,
  admin: {
    useAsTitle: 'email',
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      defaultValue: 'editor',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
    },
  ],
};
