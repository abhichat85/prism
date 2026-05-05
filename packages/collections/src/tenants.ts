import type { Access, CollectionConfig } from 'payload';

const isAdmin: Access = ({ req: { user } }) => {
  if (!user) return false;
  return (user as { role?: string }).role === 'admin';
};

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'domain', 'autoPublishPolicy'],
    description: 'Sites managed by PRISM. Each tenant owns its content scope.',
  },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: { description: 'Display name (e.g. "Einstein Labs")' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'URL-safe identifier (e.g. "einstein-labs")' },
    },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'domain',
      type: 'text',
      required: true,
      admin: { description: 'Primary domain (e.g. "einsteinlabs.ai")' },
    },
    {
      name: 'brandColor',
      type: 'text',
      admin: { description: 'Hex color (e.g. "#a78bfa")' },
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'brandVoice',
      type: 'richText',
      admin: {
        description: 'Voice rubric used by the Brand Voice Agent (Phase 3).',
      },
    },
    {
      name: 'imageStylePrompt',
      type: 'textarea',
      admin: {
        description: 'Style suffix appended to all image generation prompts.',
      },
    },
    {
      name: 'competitorUrls',
      type: 'array',
      fields: [{ name: 'url', type: 'text', required: true }],
      admin: {
        description: 'Competitor blogs the Competitor Intelligence agent watches.',
      },
    },
    {
      name: 'webhookUrl',
      type: 'text',
      admin: {
        description: 'Site endpoint that receives signed publish webhooks.',
      },
    },
    {
      name: 'webhookSecret',
      type: 'text',
      admin: {
        description: 'Shared secret for HMAC webhook signatures.',
        readOnly: true,
      },
      hooks: {
        beforeChange: [
          ({ value, operation }) => {
            if (operation === 'create' && !value) {
              return crypto.randomUUID().replace(/-/g, '');
            }
            return value;
          },
        ],
      },
    },
    {
      name: 'apiKey',
      type: 'text',
      admin: {
        description: 'Read-only consumer key for @prism/client.',
        readOnly: true,
      },
      hooks: {
        beforeChange: [
          ({ value, operation }) => {
            if (operation === 'create' && !value) {
              return `prk_${crypto.randomUUID().replace(/-/g, '')}`;
            }
            return value;
          },
        ],
      },
    },
    {
      name: 'agentApiKey',
      type: 'text',
      admin: {
        description: 'Write/agent operations key.',
        readOnly: true,
      },
      hooks: {
        beforeChange: [
          ({ value, operation }) => {
            if (operation === 'create' && !value) {
              return `prag_${crypto.randomUUID().replace(/-/g, '')}`;
            }
            return value;
          },
        ],
      },
    },
    {
      name: 'autoPublishPolicy',
      type: 'select',
      defaultValue: 'review_required',
      required: true,
      options: [
        { label: 'Review Required', value: 'review_required' },
        { label: 'Auto-Publish', value: 'auto_publish' },
      ],
      admin: {
        description: 'Whether agent-generated content auto-publishes or queues for human approval.',
      },
    },
    {
      name: 'allowedOrigins',
      type: 'array',
      fields: [{ name: 'origin', type: 'text', required: true }],
      admin: { description: 'CORS allowlist for this tenant.' },
    },
    {
      name: 'translationLanguages',
      type: 'array',
      fields: [
        {
          name: 'language',
          type: 'text',
          required: true,
          admin: { description: 'ISO 639-1 code (e.g. "es", "fr").' },
        },
      ],
      admin: { description: 'Languages the Translator agent produces sibling docs in.' },
    },
    {
      name: 'agentConfig',
      type: 'json',
      admin: {
        description:
          'Per-tenant agent model overrides. Schema: { agentName: { provider, model, baseURL?, apiKey? } }. Empty = falls back to env vars then defaults.',
      },
    },
    {
      name: 'dailyStrategyScan',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Opt in to daily Strategy Agent scans of competitor URLs.',
      },
    },
    {
      name: 'strategyScanCron',
      type: 'text',
      defaultValue: '0 6 * * *',
      admin: {
        description: 'Cron expression for the daily strategy scan (default 06:00 UTC).',
      },
    },
    // --- Phase 4: Email ---
    {
      name: 'resendApiKey',
      type: 'text',
      admin: {
        description: 'Resend API key for sending newsletters.',
      },
    },
    {
      name: 'fromEmail',
      type: 'email',
      admin: {
        description: 'Sender email for newsletters (default: newsletter@domain).',
      },
    },
    {
      name: 'fromName',
      type: 'text',
      admin: {
        description: 'Sender name for newsletters (default: tenant name).',
      },
    },
    {
      name: 'replyToEmail',
      type: 'email',
      admin: {
        description: 'Reply-to address for newsletters.',
      },
    },
    // --- Phase 4: Monitoring ---
    {
      name: 'sentryDsn',
      type: 'text',
      admin: {
        description: 'Per-tenant Sentry DSN for error tracking (optional, falls back to global).',
      },
    },
    // --- Phase 4: Social ---
    {
      name: 'autoDistribute',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Auto-distribute content to social platforms on publish.',
      },
    },
  ],
};
