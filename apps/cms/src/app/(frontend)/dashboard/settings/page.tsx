import Link from 'next/link';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { requireOperator } from '../_lib/requireOperator';
import { WebhookForm } from './WebhookForm';
import { DeliveryLog } from './DeliveryLog';
import { ApiKeyDisplay } from './ApiKeyDisplay';
import { AgentConfigEditor } from './AgentConfigEditor';
import { ResendConfig } from './ResendConfig';
import { TotpSetup } from './TotpSetup';
import { NotificationPrefs } from './NotificationPrefs';
import { getAccountSettings } from './account-actions';

export const metadata = { title: 'Settings · PRISM' };

type WebhookDoc = {
  id: number;
  url: string;
  events: string[];
  enabled: boolean;
  description?: string | null;
  lastDeliveredAt?: string | null;
  lastStatus?: string | null;
};

type SettingsSection = {
  id: string;
  label: string;
  description: string;
  adminPath?: string;
  content: React.ReactNode;
};

async function getWebhooks(tenantId: number): Promise<WebhookDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'webhooks',
      where: { tenant: { equals: tenantId } },
      sort: '-createdAt',
      limit: 50,
      overrideAccess: true,
    });
    return result.docs as WebhookDoc[];
  } catch {
    return [];
  }
}

async function getTenantKeys(tenantId: number): Promise<{ apiKey?: string; agentApiKey?: string }> {
  try {
    const payload = await getPayload({ config });
    const tenant = await payload.findByID({
      collection: 'tenants',
      id: tenantId,
      overrideAccess: true,
    }) as { apiKey?: string; agentApiKey?: string };
    return { apiKey: tenant.apiKey, agentApiKey: tenant.agentApiKey };
  } catch {
    return {};
  }
}

type TenantConfig = {
  agentConfig?: Record<string, unknown>;
  resendApiKey?: string;
  fromEmail?: string;
  fromName?: string;
  replyToEmail?: string;
  translationLanguages?: Array<{ language: string }>;
  autoPublishPolicy?: string;
  dailyStrategyScan?: boolean;
  strategyScanCron?: string;
  autoDistribute?: boolean;
  competitorUrls?: Array<{ url: string }>;
  allowedOrigins?: Array<{ origin: string }>;
};

type AuditEvent = {
  id: number;
  actorType?: string;
  actor?: { id: number; name?: string; email?: string } | number | null;
  action?: string;
  collection?: string;
  docTitle?: string;
  timestamp?: string;
};

function relativeTime(ts?: string): string {
  if (!ts) return '—';
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

async function getAuditEvents(tenantId: number): Promise<AuditEvent[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'audit-events',
      where: { tenantId: { equals: String(tenantId) } },
      sort: '-timestamp',
      limit: 20,
      depth: 1,
      overrideAccess: true,
    });
    return result.docs as AuditEvent[];
  } catch {
    return [];
  }
}

async function getTenantConfig(tenantId: number): Promise<TenantConfig> {
  try {
    const payload = await getPayload({ config });
    const tenant = await payload.findByID({
      collection: 'tenants',
      id: tenantId,
      overrideAccess: true,
    }) as TenantConfig;
    const t = tenant as Record<string, unknown>;
    return {
      agentConfig: t.agentConfig as Record<string, unknown> | undefined,
      resendApiKey: t.resendApiKey as string | undefined,
      fromEmail: t.fromEmail as string | undefined,
      fromName: t.fromName as string | undefined,
      replyToEmail: t.replyToEmail as string | undefined,
      translationLanguages: t.translationLanguages as Array<{ language: string }> | undefined,
      autoPublishPolicy: t.autoPublishPolicy as string | undefined,
      dailyStrategyScan: t.dailyStrategyScan as boolean | undefined,
      strategyScanCron: t.strategyScanCron as string | undefined,
      autoDistribute: t.autoDistribute as boolean | undefined,
      competitorUrls: t.competitorUrls as Array<{ url: string }> | undefined,
      allowedOrigins: t.allowedOrigins as Array<{ origin: string }> | undefined,
    };
  } catch {
    return {};
  }
}

/** Agent names and their hardcoded defaults — kept in sync with @prism/agents */
const AGENT_NAMES = [
  'research',
  'writer',
  'editor',
  'factCheck',
  'brandVoice',
  'seo',
  'headline',
  'image',
  'repurposer',
  'translator',
] as const;

const AGENT_DEFAULTS: Record<string, { provider: string; model: string }> = {
  research: { provider: 'anthropic', model: 'claude-haiku-4-5' },
  writer: { provider: 'anthropic', model: 'claude-sonnet-4-6' },
  editor: { provider: 'anthropic', model: 'claude-sonnet-4-6' },
  factCheck: { provider: 'anthropic', model: 'claude-haiku-4-5' },
  brandVoice: { provider: 'anthropic', model: 'claude-haiku-4-5' },
  seo: { provider: 'anthropic', model: 'claude-haiku-4-5' },
  headline: { provider: 'anthropic', model: 'claude-haiku-4-5' },
  image: { provider: 'openai', model: 'dall-e-3' },
  repurposer: { provider: 'anthropic', model: 'claude-haiku-4-5' },
  translator: { provider: 'anthropic', model: 'claude-haiku-4-5' },
};

function buildSections(
  webhooks: WebhookDoc[],
  tenantId: number,
  keys: { apiKey?: string; agentApiKey?: string },
  accountSettings: { totpEnabled: boolean; notifyOnReviewReady: boolean; notifyOnPublished: boolean },
  tenantConfig: TenantConfig,
  auditEvents: AuditEvent[],
): SettingsSection[] {
  return [
    {
      id: 'general',
      label: 'General',
      description: 'Tenant name, logo, brand colours, and timezone.',
      adminPath: '/admin/collections/tenants',
      content: (
        <div>
          <p className="dash-editor__text dash-editor__text--muted">
            Manage your tenant display name, logo, and brand settings in the admin.
          </p>
          <a
            href="/admin/collections/tenants"
            className="btn btn--secondary"
            style={{ marginTop: 14, display: 'inline-block' }}
          >
            Open in admin →
          </a>
        </div>
      ),
    },
    {
      id: 'members',
      label: 'Members',
      description: 'Invite team members and manage roles (admin, editor, author, viewer).',
      adminPath: '/admin/collections/authors',
      content: (
        <div>
          <p className="dash-editor__text dash-editor__text--muted">
            Add authors, assign roles, and manage access from the admin.
          </p>
          <a
            href="/admin/collections/authors"
            className="btn btn--secondary"
            style={{ marginTop: 14, display: 'inline-block' }}
          >
            Manage members →
          </a>
        </div>
      ),
    },
    {
      id: 'account',
      label: 'Account Security',
      description: 'Two-factor authentication and security settings.',
      content: <TotpSetup totpEnabled={accountSettings.totpEnabled} />,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      description: 'Control which email notifications you receive.',
      content: (
        <NotificationPrefs
          notifyOnReviewReady={accountSettings.notifyOnReviewReady}
          notifyOnPublished={accountSettings.notifyOnPublished}
        />
      ),
    },
    {
      id: 'billing',
      label: 'Billing',
      description: 'Subscription plan, usage, and invoices.',
      content: (
        <div>
          <div className="ai-banner">
            <span
              className="ai-banner__dot"
              style={{ background: 'var(--warning)' }}
              aria-hidden
            />
            <span className="ai-banner__text">
              Billing management is coming in a future release.
            </span>
          </div>
          <p className="dash-editor__text dash-editor__text--muted">
            You&apos;re on the early-access plan. Billing will appear here once
            subscription tiers are live.
          </p>
        </div>
      ),
    },
    {
      id: 'agent-config',
      label: 'Agent models',
      description: 'Override the default AI model for each agent in your content pipeline.',
      content: (
        <AgentConfigEditor
          currentConfig={(tenantConfig.agentConfig ?? {}) as Record<string, { provider: string; model: string; baseURL?: string }>}
          agentNames={[...AGENT_NAMES]}
          defaults={AGENT_DEFAULTS}
        />
      ),
    },
    {
      id: 'integrations',
      label: 'Integrations',
      description: 'Connect third-party tools — analytics, social, CRM.',
      content: (
        <div>
          <div className="dash-integration-list">
            {[
              { name: 'Plausible Analytics', status: 'not connected', icon: '📊' },
              { name: 'Slack notifications', status: 'not connected', icon: '💬' },
              { name: 'Zapier / Make', status: 'coming soon', icon: '⚡' },
            ].map((i) => (
              <div key={i.name} className="dash-integration-row">
                <span className="dash-integration-row__icon" aria-hidden>{i.icon}</span>
                <span className="dash-integration-row__name">{i.name}</span>
                <span
                  className={`pill ${
                    i.status === 'configured'
                      ? 'pill--approved'
                      : i.status === 'coming soon'
                        ? 'pill--draft'
                        : 'pill--idle'
                  }`}
                >
                  {i.status}
                </span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16 }}>
            <ResendConfig
              resendApiKey={tenantConfig.resendApiKey}
              fromEmail={tenantConfig.fromEmail}
              fromName={tenantConfig.fromName}
              replyToEmail={tenantConfig.replyToEmail}
            />
          </div>
        </div>
      ),
    },
    {
      id: 'api-keys',
      label: 'API keys',
      description: 'Read API key and agent key for external integrations.',
      content: (
        <div>
          <ApiKeyDisplay
            label="Consumer key (prk_*)"
            keyValue={keys.apiKey}
            description="Read-only access to your published content via the @prism/client SDK."
          />
          <ApiKeyDisplay
            label="Agent key (prag_*)"
            keyValue={keys.agentApiKey}
            description="Write access for agent operations and the MCP server. Keep this secret."
          />
          <p className="dash-editor__text dash-editor__text--muted" style={{ marginTop: 16, fontSize: 11 }}>
            Keys are generated automatically. To rotate a key, contact your admin or regenerate it in the{' '}
            <a href="/admin/collections/tenants" style={{ color: 'var(--accent-glow)' }}>admin panel</a>.
          </p>
        </div>
      ),
    },
    {
      id: 'webhooks',
      label: 'Webhooks',
      description: 'Push content events to external endpoints on publish, update, delete.',
      content: (
        <>
          <WebhookForm initialWebhooks={webhooks} />
          <DeliveryLog tenantId={tenantId} />
        </>
      ),
    },
    {
      id: 'pipeline',
      label: 'Content pipeline',
      description: 'Auto-publish policy, translation languages, strategy scanning, and distribution.',
      content: (
        <div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Auto-publish policy</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
              Current: <span className={`pill ${tenantConfig.autoPublishPolicy === 'auto_publish' ? 'pill--approved' : 'pill--draft'}`}>
                {tenantConfig.autoPublishPolicy === 'auto_publish' ? 'Auto-publish' : 'Review required'}
              </span>
            </div>
            <p className="dash-editor__text dash-editor__text--muted" style={{ marginTop: 6, fontSize: 11 }}>
              Controls whether AI-generated content auto-publishes or queues for human review.{' '}
              <a href="/admin/collections/tenants" style={{ color: 'var(--accent-glow)' }}>Change in admin →</a>
            </p>
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Translation languages</div>
            {tenantConfig.translationLanguages && tenantConfig.translationLanguages.length > 0 ? (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {tenantConfig.translationLanguages.map((l, i) => (
                  <span key={i} className="pill pill--draft">{l.language}</span>
                ))}
              </div>
            ) : (
              <p className="dash-editor__text dash-editor__text--muted" style={{ fontSize: 11 }}>
                No languages configured.{' '}
                <a href="/admin/collections/tenants" style={{ color: 'var(--accent-glow)' }}>Add in admin →</a>
              </p>
            )}
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Daily strategy scan</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
              <span className={`pill ${tenantConfig.dailyStrategyScan ? 'pill--approved' : 'pill--idle'}`}>
                {tenantConfig.dailyStrategyScan ? 'Enabled' : 'Disabled'}
              </span>
              {tenantConfig.dailyStrategyScan && tenantConfig.strategyScanCron && (
                <span style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                  cron: {tenantConfig.strategyScanCron}
                </span>
              )}
            </div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Auto-distribute on publish</div>
            <span className={`pill ${tenantConfig.autoDistribute ? 'pill--approved' : 'pill--idle'}`}>
              {tenantConfig.autoDistribute ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          {tenantConfig.competitorUrls && tenantConfig.competitorUrls.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Competitor URLs</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                {tenantConfig.competitorUrls.map((c, i) => (
                  <div key={i}>{c.url}</div>
                ))}
              </div>
            </div>
          )}
          {tenantConfig.allowedOrigins && tenantConfig.allowedOrigins.length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Allowed CORS origins</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>
                {tenantConfig.allowedOrigins.map((o, i) => (
                  <div key={i}>{o.origin}</div>
                ))}
              </div>
            </div>
          )}
          <p className="dash-editor__text dash-editor__text--muted" style={{ marginTop: 16, fontSize: 11 }}>
            To change these settings, edit your tenant configuration in the{' '}
            <a href="/admin/collections/tenants" style={{ color: 'var(--accent-glow)' }}>admin panel</a>.
          </p>
        </div>
      ),
    },
    {
      id: 'domains',
      label: 'Domains',
      description: 'Custom domain routing for your published content.',
      content: (
        <div>
          <div className="ai-banner">
            <span
              className="ai-banner__dot"
              style={{ background: 'var(--warning)' }}
              aria-hidden
            />
            <span className="ai-banner__text">
              Custom domain support is coming in a future release.
            </span>
          </div>
          <p
            className="dash-editor__text dash-editor__text--muted"
            style={{ marginTop: 12 }}
          >
            You&apos;ll be able to point a custom domain to your PRISM-hosted content
            once this feature ships.
          </p>
        </div>
      ),
    },
    {
      id: 'audit-log',
      label: 'Audit log',
      description: 'Operator-only view of who changed what, and when.',
      adminPath: '/admin/collections/audit-events',
      content: (
        <div>
          {auditEvents.length === 0 ? (
            <p className="dash-editor__text dash-editor__text--muted">
              No audit events yet. Actions recorded as you use the dashboard.
            </p>
          ) : (
            <div className="dash-table">
              <div
                className="dash-table__head"
                style={{ gridTemplateColumns: '90px 80px 120px 1.5fr 90px' }}
              >
                <div>Actor</div>
                <div>Action</div>
                <div>Collection</div>
                <div>Document</div>
                <div>When</div>
              </div>
              {auditEvents.map((ev) => {
                const actorName =
                  ev.actor && typeof ev.actor === 'object'
                    ? (ev.actor as { name?: string; email?: string }).name ??
                      (ev.actor as { email?: string }).email ??
                      '—'
                    : ev.actorType ?? '—';
                const actorPill =
                  ev.actorType === 'human'
                    ? 'pill--draft'
                    : ev.actorType === 'agent'
                      ? 'pill--review'
                      : 'pill--idle';
                return (
                  <div
                    key={ev.id}
                    className="dash-table__row"
                    style={{ gridTemplateColumns: '90px 80px 120px 1.5fr 90px' }}
                  >
                    <div>
                      <span className={`pill ${actorPill}`} style={{ fontSize: 9 }}>
                        {ev.actorType ?? '?'}
                      </span>
                      <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {actorName}
                      </div>
                    </div>
                    <div className="dash-table__cell" style={{ fontSize: 12 }}>
                      {ev.action ?? '—'}
                    </div>
                    <div
                      className="dash-table__cell"
                      style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-3)' }}
                    >
                      {ev.collection ?? '—'}
                    </div>
                    <div
                      className="dash-table__cell"
                      style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {ev.docTitle ? (ev.docTitle.length > 40 ? ev.docTitle.slice(0, 40) + '…' : ev.docTitle) : '—'}
                    </div>
                    <div
                      className="dash-table__cell"
                      style={{ fontSize: 10, color: 'var(--text-4)', fontFamily: 'var(--font-mono)' }}
                    >
                      {relativeTime(ev.timestamp)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <a
            href="/admin/collections/audit-events"
            className="btn btn--ghost btn--sm"
            style={{ marginTop: 14, display: 'inline-block' }}
            target="_blank"
            rel="noopener"
          >
            View full log in admin →
          </a>
        </div>
      ),
    },
  ];
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams?: { section?: string };
}) {
  const { tenant } = await requireOperator();
  const activeId = searchParams?.section ?? 'general';
  const needsAccount = activeId === 'account' || activeId === 'notifications';
  const needsTenantConfig = activeId === 'agent-config' || activeId === 'integrations' || activeId === 'pipeline';
  const defaultAccountSettings = { totpEnabled: false, notifyOnReviewReady: true, notifyOnPublished: false };
  const [webhooks, keys, accountSettings, tenantConfig, auditEvents] = await Promise.all([
    activeId === 'webhooks' ? getWebhooks(tenant.id) : Promise.resolve([] as WebhookDoc[]),
    activeId === 'api-keys' ? getTenantKeys(tenant.id) : Promise.resolve({}),
    needsAccount ? getAccountSettings() : Promise.resolve(defaultAccountSettings),
    needsTenantConfig ? getTenantConfig(tenant.id) : Promise.resolve({} as TenantConfig),
    activeId === 'audit-log' ? getAuditEvents(tenant.id) : Promise.resolve([] as AuditEvent[]),
  ]);
  const sections = buildSections(webhooks, tenant.id, keys, accountSettings, tenantConfig, auditEvents);
  const active = sections.find((s) => s.id === activeId) ?? sections[0]!;

  return (
    <>
      <Topbar crumbs={[{ label: 'Settings' }]} title="Settings" />
      <div
        className="dash-content fade-in"
        style={{ padding: 0, flex: 1, display: 'flex', overflow: 'hidden' }}
      >
        {/* Left sub-nav */}
        <nav className="dash-settings-nav">
          {sections.map((s) => (
            <Link
              key={s.id}
              href={`/dashboard/settings?section=${s.id}`}
              className={`dash-settings-nav__item ${s.id === activeId ? 'is-active' : ''}`}
            >
              {s.label}
            </Link>
          ))}
        </nav>

        {/* Right content panel */}
        <div className="dash-settings-content">
          <div className="card-section-label">{active.label}</div>
          <p
            className="dash-editor__text dash-editor__text--muted"
            style={{ marginBottom: 18 }}
          >
            {active.description}
          </p>
          {active.content}
        </div>
      </div>
    </>
  );
}
