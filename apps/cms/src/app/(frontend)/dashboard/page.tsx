import Link from 'next/link';

export const metadata = {
  title: 'Dashboard · PRISM',
};

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
const CLERK_ENABLED = CLERK_KEY.startsWith('pk_') && !CLERK_KEY.includes('REPLACE_ME');

/**
 * Product landing page.
 *   - Clerk enabled  → /sign-in gate enforced by middleware; user info shown.
 *   - Clerk disabled → anonymous preview mode; banner suggests setting Clerk keys.
 *
 * This is a starter shell — flesh out widgets, sections, and links to the
 * rest of the product as the surface area grows.
 */
export default async function DashboardPage() {
  let firstName = 'there';
  let UserHeader: React.ReactNode = (
    <span style={{ color: '#9da0ad', fontSize: '0.85rem' }}>Anonymous preview</span>
  );

  if (CLERK_ENABLED) {
    const { currentUser } = await import('@clerk/nextjs/server');
    const { UserButton } = await import('@clerk/nextjs');
    const user = await currentUser();
    firstName =
      user?.firstName ?? user?.emailAddresses[0]?.emailAddress ?? 'there';
    UserHeader = <UserButton afterSignOutUrl="/" />;
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#0d0d15',
        color: '#e9eaef',
        fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 2rem',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Link
          href="/dashboard"
          style={{ color: '#e9eaef', textDecoration: 'none', fontWeight: 600 }}
        >
          PRISM
        </Link>
        {UserHeader}
      </header>

      {!CLERK_ENABLED && (
        <div
          style={{
            margin: '1.5rem 2rem 0',
            padding: '0.85rem 1rem',
            border: '1px solid #4f3d20',
            background: '#2a2010',
            color: '#f3c977',
            borderRadius: 8,
            fontSize: '0.9rem',
          }}
        >
          <strong>Anonymous preview mode.</strong> Drop real Clerk keys into{' '}
          <code>.env.local</code> (NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
          CLERK_SECRET_KEY) to enable sign-in / sign-up.
        </div>
      )}

      <section style={{ padding: '3rem 2rem', maxWidth: 1100, margin: '0 auto' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome, {firstName}.</h1>
        <p style={{ color: '#9da0ad', marginBottom: '2.5rem' }}>
          You're in. This is the product dashboard — the launch pad to everything else.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1rem',
          }}
        >
          <DashboardCard
            href="/admin"
            title="CMS Admin"
            description="Manage tenants, posts, agents, and pipelines (Payload-authenticated)."
          />
          <DashboardCard
            href="/dashboard/agents"
            title="Agents"
            description="Configure AI agents and content pipelines. (coming soon)"
          />
          <DashboardCard
            href="/dashboard/analytics"
            title="Analytics"
            description="Pipeline runs, content performance, traffic. (coming soon)"
          />
          <DashboardCard
            href="/dashboard/settings"
            title="Settings"
            description="Workspace settings, billing, integrations. (coming soon)"
          />
        </div>
      </section>
    </main>
  );
}

function DashboardCard({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      style={{
        display: 'block',
        padding: '1.5rem',
        borderRadius: 12,
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        color: '#e9eaef',
        textDecoration: 'none',
      }}
    >
      <div style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.4rem' }}>
        {title}
      </div>
      <div style={{ color: '#9da0ad', fontSize: '0.9rem', lineHeight: 1.5 }}>
        {description}
      </div>
    </Link>
  );
}
