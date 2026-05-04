import type { Access, CollectionConfig } from 'payload';

const isEditorOrAbove: Access = ({ req: { user } }) => {
  if (!user) return false;
  const role = (user as { role?: string }).role;
  return role === 'admin' || role === 'editor';
};

export const Tags: CollectionConfig = {
  slug: 'tags',
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'slug', 'color'],
    description: 'Taxonomy. Tags can be tenant-scoped or global (tenant left empty).',
  },
  access: {
    read: () => true,
    create: isEditorOrAbove,
    update: isEditorOrAbove,
    delete: isEditorOrAbove,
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
