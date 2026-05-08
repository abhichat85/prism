import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

export const ContentBriefs: CollectionConfig = {
  slug: 'content-briefs',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'source', 'targetCollection', 'updatedAt'],
    description: 'AI content pipeline briefs — manual or strategy-suggested.',
    components: {
      edit: {
        beforeDocumentControls: [
          '/components/admin/ContentBriefRunButton',
        ],
      },
    },
  },
  // No versions/drafts here — this collection's `status` field is the
  // workflow state machine (suggested → approved → in_progress → completed).
  // Adding `versions: { drafts: true }` would create a `_status` enum that
  // collides with the user-facing `status` field's enum.
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: ({ req }) => Boolean(req.user && (req.user as { role?: string }).role === 'admin'),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'topic', type: 'textarea', required: true },
    {
      name: 'targetCollection',
      type: 'select',
      required: true,
      options: [
        { label: 'Posts', value: 'posts' },
        { label: 'Newsletters', value: 'newsletters' },
        { label: 'Case Studies', value: 'case-studies' },
        { label: 'Docs', value: 'docs' },
      ],
    },
    {
      name: 'keywords',
      type: 'array',
      fields: [{ name: 'keyword', type: 'text', required: true }],
      admin: { description: 'SEO target keywords.' },
    },
    { name: 'targetAudience', type: 'text' },
    {
      name: 'tone',
      type: 'select',
      defaultValue: 'professional',
      options: [
        { label: 'Professional', value: 'professional' },
        { label: 'Conversational', value: 'conversational' },
        { label: 'Technical', value: 'technical' },
        { label: 'Storytelling', value: 'storytelling' },
      ],
    },
    { name: 'outline', type: 'richText' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'suggested',
      required: true,
      options: [
        { label: 'Suggested', value: 'suggested' },
        { label: 'Approved', value: 'approved' },
        { label: 'Dismissed', value: 'dismissed' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Completed', value: 'completed' },
        { label: 'Failed', value: 'failed' },
      ],
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'manual',
      admin: { readOnly: true, position: 'sidebar' },
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'Strategy Agent', value: 'strategy_agent' },
      ],
    },
    {
      name: 'agentJob',
      type: 'relationship',
      relationTo: 'agent-jobs',
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'performanceContext',
      type: 'json',
      admin: {
        readOnly: true,
        description: 'Strategy agent attaches gap score and competitor refs.',
      },
    },
  ],
};
