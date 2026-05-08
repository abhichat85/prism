import Link from 'next/link';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Settings · PRISM' };

export default function SettingsPage() {
  return (
    <>
      <Topbar crumbs={[{ label: 'Settings' }]} title="Settings" />
      <div className="dash-content fade-in">
        <div className="card" style={{ marginBottom: 12 }}>
          <div className="card-section-label">Tenant</div>
          <p className="dash-editor__text dash-editor__text--muted">
            Manage tenant info, members, billing, and integrations from{' '}
            <Link href="/admin" style={{ color: 'var(--accent-glow)' }}>
              the admin
            </Link>
            .
          </p>
        </div>
        <div className="card" style={{ marginBottom: 12 }}>
          <div className="card-section-label">API</div>
          <p className="dash-editor__text dash-editor__text--muted">
            Generate API keys for the public read API and the MCP server.
            Available in the admin under <code>API Keys</code>.
          </p>
        </div>
        <div className="card">
          <div className="card-section-label">Audit log</div>
          <p className="dash-editor__text dash-editor__text--muted">
            View who changed what, when. Available in the admin under{' '}
            <code>Audit Events</code>.
          </p>
        </div>
      </div>
    </>
  );
}
