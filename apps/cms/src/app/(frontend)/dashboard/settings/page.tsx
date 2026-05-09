import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Settings · PRISM' };

type SettingsSection = {
  id: string;
  label: string;
  description: string;
  adminPath?: string; // deep-link into /admin
  content: React.ReactNode;
};

const sections: SettingsSection[] = [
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
        <a href="/admin/collections/tenants" className="btn btn--secondary" style={{ marginTop: 14, display: 'inline-block' }}>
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
        <a href="/admin/collections/authors" className="btn btn--secondary" style={{ marginTop: 14, display: 'inline-block' }}>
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
          <span className="ai-banner__dot" style={{ background: 'var(--warning)' }} aria-hidden />
          <span className="ai-banner__text">
            Billing management is coming in a future release.
          </span>
        </div>
        <p className="dash-editor__text dash-editor__text--muted">
          You&apos;re on the early-access plan. Billing will appear here once subscription tiers are live.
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
              <span className={`pill ${i.status === 'configured' ? 'pill--approved' : i.status === 'coming soon' ? 'pill--draft' : 'pill--idle'}`}>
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
    description: 'Generate keys for the public read API and the MCP server.',
    adminPath: '/admin',
    content: (
      <div>
        <p className="dash-editor__text dash-editor__text--muted">
          API keys are managed in the admin panel. Each key can be scoped to read-only access for specific collections.
        </p>
        <a href="/admin" className="btn btn--secondary" style={{ marginTop: 14, display: 'inline-block' }}>
          Manage API keys →
        </a>
      </div>
    ),
  },
  {
    id: 'webhooks',
    label: 'Webhooks',
    description: 'Push content events to external endpoints on publish, update, delete.',
    content: (
      <div>
        <div className="empty-state" style={{ padding: '32px 20px' }}>
          <h3>No webhooks configured</h3>
          <p>Webhooks fire when content is published, updated, or deleted. Add one to connect to Zapier, Make, or a custom endpoint.</p>
          <button type="button" className="btn btn--primary">+ Add webhook</button>
        </div>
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
          <span className="ai-banner__dot" style={{ background: 'var(--warning)' }} aria-hidden />
          <span className="ai-banner__text">Custom domain support is coming in a future release.</span>
        </div>
        <p className="dash-editor__text dash-editor__text--muted" style={{ marginTop: 12 }}>
          You&apos;ll be able to point a custom domain to your PRISM-hosted content once this feature ships.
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
          The audit log records every significant action — content changes, agent runs, member additions. Visible to admins only.
        </p>
        <a href="/admin/collections/audit-events" className="btn btn--secondary" style={{ marginTop: 14, display: 'inline-block' }}>
          View audit log →
        </a>
      </div>
    ),
  },
];

export default function SettingsPage({
  searchParams,
}: {
  searchParams?: { section?: string };
}) {
  const activeId = searchParams?.section ?? 'general';
  const active = sections.find((s) => s.id === activeId) ?? sections[0]!;

  return (
    <>
      <Topbar crumbs={[{ label: 'Settings' }]} title="Settings" />
      <div className="dash-content fade-in" style={{ padding: 0, flex: 1, display: 'flex', overflow: 'hidden' }}>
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
          <p className="dash-editor__text dash-editor__text--muted" style={{ marginBottom: 18 }}>
            {active.description}
          </p>
          {active.content}
        </div>
      </div>
    </>
  );
}
