import type { Access, CollectionConfig } from 'payload';

const isAdmin: Access = ({ req: { user } }) => {
  if (!user) return false;
  return (user as { role?: string }).role === 'admin';
};

const denyAll: Access = () => false;

export const AuditEvents: CollectionConfig = {
  slug: 'audit-events',
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['action', 'collection', 'docTitle', 'actorType', 'timestamp'],
    description: 'Immutable log of all write operations.',
  },
  access: {
    read: isAdmin,
    create: denyAll,
    update: denyAll,
    delete: denyAll,
  },
  fields: [
    {
      name: 'actor',
      type: 'relationship',
      relationTo: 'authors',
      admin: { readOnly: true },
    },
    {
      name: 'actorType',
      type: 'select',
      required: true,
      options: [
        { label: 'Human', value: 'human' },
        { label: 'Agent', value: 'agent' },
        { label: 'System', value: 'system' },
      ],
    },
    {
      name: 'action',
      type: 'select',
      required: true,
      options: [
        { label: 'Create', value: 'create' },
        { label: 'Update', value: 'update' },
        { label: 'Delete', value: 'delete' },
        { label: 'Publish', value: 'publish' },
        { label: 'Login', value: 'login' },
        { label: 'Send', value: 'send' },
      ],
    },
    {
      name: 'collection',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'docId',
      type: 'text',
      required: true,
    },
    {
      name: 'docTitle',
      type: 'text',
      admin: { description: 'Title snapshot at time of action.' },
    },
    {
      name: 'tenantId',
      type: 'text',
      index: true,
    },
    {
      name: 'oldValue',
      type: 'json',
      admin: { description: 'Changed fields only (previous values).' },
    },
    {
      name: 'newValue',
      type: 'json',
      admin: { description: 'Changed fields only (new values).' },
    },
    {
      name: 'ipAddress',
      type: 'text',
    },
    {
      name: 'userAgent',
      type: 'text',
    },
    {
      name: 'timestamp',
      type: 'date',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
};
