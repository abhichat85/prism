import type { CollectionConfig } from 'payload';
import { tenantScopedRead } from './access/tenant-scoped';

const isAdmin = ({ req }: { req: { user?: unknown } }) =>
  Boolean(req.user && (req.user as { role?: string }).role === 'admin');

const isAuthenticated = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);

export const ContentPerformance: CollectionConfig = {
  slug: 'content-performance',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['post', 'source', 'pageViews', 'measuredAt'],
    description: 'Analytics data received from external tools per post.',
  },
  access: {
    read: tenantScopedRead,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAdmin,
  },
  fields: [
    { name: 'post', type: 'relationship', relationTo: 'posts', required: true },
    {
      name: 'source',
      type: 'text',
      required: true,
      admin: { description: 'Analytics tool name (e.g. plausible, ga4).' },
    },
    {
      name: 'contentType',
      type: 'select',
      index: true,
      options: [
        { label: 'Post', value: 'posts' },
        { label: 'Newsletter', value: 'newsletters' },
        { label: 'Case Study', value: 'case-studies' },
        { label: 'Doc', value: 'docs' },
      ],
      admin: { description: 'Content type this performance record belongs to.' },
    },
    {
      name: 'pillar',
      type: 'text',
      index: true,
      admin: { description: 'Strategy pillar this content is tagged with.' },
    },
    { name: 'pageViews', type: 'number' },
    { name: 'uniqueVisitors', type: 'number' },
    { name: 'avgTimeOnPage', type: 'number', admin: { description: 'Seconds.' } },
    { name: 'bounceRate', type: 'number', admin: { description: '0–100.' } },
    { name: 'conversions', type: 'number' },
    {
      name: 'measuredAt',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
  indexes: [
    {
      fields: ['post', 'source', 'measuredAt'],
      unique: true,
    },
  ],
};
