import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

/**
 * Agents — configurable workers per tenant.
 * In v1 there are four built-in types: brief-writer, research, analytics, distribution.
 * Each agent has a prompt, model, trigger config, and a status.
 *
 * NOTE: collection slug is `agents-config` because Payload's multi-tenant plugin
 * uses the `agents` namespace internally. Using a distinct slug avoids the clash.
 */
export const Agents: CollectionConfig = {
  slug: 'agents-config',
  admin: {
    useAsTitle: 'name',
    description: 'AI agents that suggest briefs, research, analyze, and distribute content.',
    defaultColumns: ['name', 'type', 'status', 'lastRunAt'],
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: tenantScopedWrite,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Brief writer', value: 'brief-writer' },
        { label: 'Research', value: 'research' },
        { label: 'Analytics', value: 'analytics' },
        { label: 'Distribution', value: 'distribution' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'idle',
      options: [
        { label: 'Running', value: 'running' },
        { label: 'Idle', value: 'idle' },
      ],
    },
    { name: 'description', type: 'textarea' },
    {
      name: 'prompt',
      type: 'textarea',
      admin: { description: 'System prompt used when the agent runs.' },
    },
    {
      name: 'model',
      type: 'select',
      required: true,
      defaultValue: 'claude-sonnet',
      options: [
        { label: 'Claude Sonnet', value: 'claude-sonnet' },
        { label: 'Claude Opus', value: 'claude-opus' },
        { label: 'Claude Haiku', value: 'claude-haiku' },
      ],
    },
    {
      name: 'trigger',
      type: 'select',
      required: true,
      defaultValue: 'manual',
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'Cron', value: 'cron' },
        { label: 'Event', value: 'event' },
      ],
    },
    {
      name: 'cronSchedule',
      type: 'text',
      admin: { condition: (d) => d?.trigger === 'cron' },
    },
    {
      name: 'lastRunAt',
      type: 'date',
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'metrics',
      type: 'json',
      admin: { description: 'Computed counters (runs, output, success rate).' },
    },
  ],
};
