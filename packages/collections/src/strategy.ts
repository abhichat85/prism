import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

/**
 * Strategy — one document per tenant. Captures the editorial direction:
 * content pillars (with target weight), voice traits, and a brand statement.
 * Drives agent prompts and informs operator decisions.
 */
export const Strategy: CollectionConfig = {
  slug: 'strategy',
  admin: {
    useAsTitle: 'name',
    description: 'Editorial strategy — pillars, voice, and brand statement.',
    defaultColumns: ['name', 'updatedAt'],
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: tenantScopedWrite,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      defaultValue: 'Strategy',
      admin: { description: 'A label so the doc is easy to find.' },
    },
    {
      name: 'pillars',
      type: 'array',
      labels: { singular: 'Pillar', plural: 'Pillars' },
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'weight',
          type: 'number',
          required: true,
          min: 0,
          max: 100,
          defaultValue: 25,
          admin: { description: 'Target percentage of content (0-100).' },
        },
        { name: 'description', type: 'textarea' },
      ],
    },
    {
      name: 'voiceTraits',
      type: 'array',
      labels: { singular: 'Voice trait', plural: 'Voice traits' },
      fields: [{ name: 'trait', type: 'text', required: true }],
    },
    {
      name: 'brandStatement',
      type: 'richText',
    },
  ],
};
