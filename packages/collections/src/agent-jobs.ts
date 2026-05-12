import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

const isAdmin = ({ req }: { req: { user?: unknown } }) =>
  Boolean(req.user && (req.user as { role?: string }).role === 'admin');

export const AgentJobs: CollectionConfig = {
  slug: 'agent-jobs',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['pipeline', 'status', 'startedAt', 'completedAt'],
    description: 'Audit trail for every agent pipeline run.',
    components: {
      edit: {
        beforeDocumentControls: [
          '/components/admin/AgentJobTimeline',
        ],
      },
    },
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'contentBrief',
      type: 'relationship',
      relationTo: 'content-briefs',
      admin: { description: 'Set for content pipelines; null for repurpose/translate.' },
    },
    {
      name: 'sourcePost',
      type: 'relationship',
      relationTo: 'posts',
      admin: { description: 'Set for repurpose/translate pipelines.' },
    },
    {
      name: 'pipeline',
      type: 'select',
      required: true,
      options: [
        { label: 'Content', value: 'content' },
        { label: 'Repurpose', value: 'repurpose' },
        { label: 'Translate', value: 'translate' },
        { label: 'Agent run', value: 'agent-run' },
      ],
    },
    {
      name: 'agentConfig',
      type: 'relationship',
      relationTo: 'agents-config',
      admin: { description: 'Set for agent-run pipelines triggered from the operator shell.' },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'queued',
      options: [
        { label: 'Queued', value: 'queued' },
        { label: 'Running', value: 'running' },
        { label: 'Completed', value: 'completed' },
        { label: 'Failed', value: 'failed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
    {
      name: 'steps',
      type: 'array',
      fields: [
        { name: 'agent', type: 'text', required: true },
        {
          name: 'status',
          type: 'select',
          required: true,
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Running', value: 'running' },
            { label: 'Done', value: 'done' },
            { label: 'Failed', value: 'failed' },
            { label: 'Skipped', value: 'skipped' },
          ],
        },
        { name: 'startedAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'completedAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'outputPreview', type: 'textarea' },
        { name: 'error', type: 'textarea' },
        { name: 'model', type: 'text' },
        { name: 'tokensIn', type: 'number' },
        { name: 'tokensOut', type: 'number' },
      ],
    },
    { name: 'resultId', type: 'text', admin: { readOnly: true } },
    { name: 'resultCollection', type: 'text', admin: { readOnly: true } },
    {
      name: 'startedAt',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'completedAt',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    { name: 'errorMessage', type: 'textarea', admin: { readOnly: true } },
  ],
};
