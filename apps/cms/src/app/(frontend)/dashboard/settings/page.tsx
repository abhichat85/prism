import Link from 'next/link';
import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { requireOperator } from '../_lib/requireOperator';
import { WebhookForm } from './WebhookForm';
import { DeliveryLog } from './DeliveryLog';
import { ApiKeyDisplay } from './ApiKeyDisplay';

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

function buildSections(
  webhooks: WebhookDoc[],
  tenantId: number,
  keys: { apiKey?: string; agentApiKey?: string },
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
      id: 'integrations',
      label: 'Integrations',
      description: 'Connect third-party tools — analytics, social, CRM.',
      content: (
        <div>
          <div className="dash-integration-list">
            {[
              { name: 'Plausible Analytics', status: 'not connected', icon: '📊' },
              { name: 'Resend', status: 'configured', icon: '📧' },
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
          <p className="dash-editor__text dash-editor__text--muted">
            The audit log records every significant action — content changes, agent
            runs, member additions. Visible to admins only.
          </p>
          <a
            href="/admin/collections/audit-events"
            className="btn btn--secondary"
            style={{ marginTop: 14, display: 'inline-block' }}
          >
            View audit log →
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
  const [webhooks, keys] = await Promise.all([
    activeId === 'webhooks' ? getWebhooks(tenant.id) : Promise.resolve([] as WebhookDoc[]),
    activeId === 'api-keys' ? getTenantKeys(tenant.id) : Promise.resolve({}),
  ]);
  const sections = buildSections(webhooks, tenant.id, keys);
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
