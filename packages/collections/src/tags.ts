import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

export const Tags: CollectionConfig = {
  slug: 'tags',
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'slug', 'color'],
    description: 'Taxonomy. Tags can be tenant-scoped or global (tenant left empty).',
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: tenantScopedWrite,
  },
  fields: [
    { name: 'label', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'color',
      type: 'text',
      admin: {
        description:
          'Hex color for chip display. Defaults to tenant brandColor if empty.',
      },
    },
    { name: 'description', type: 'textarea' },
  ],
};
