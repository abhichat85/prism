export const metadata = {
  title: 'Sign in · PRISM',
};

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
const CLERK_ENABLED = CLERK_KEY.startsWith('pk_') && !CLERK_KEY.includes('REPLACE_ME');

export default async function SignInPage() {
  if (!CLERK_ENABLED) {
    return <ClerkNotConfigured action="sign in" />;
  }
  const { SignIn } = await import('@clerk/nextjs');
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: '#0d0d15',
      }}
    >
      <SignIn />
    </main>
  );
}

function ClerkNotConfigured({ action }: { action: string }) {
  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: '#0d0d15',
        color: '#e9eaef',
        fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
      }}
    >
      <div style={{ maxWidth: 480, textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Clerk not configured</h1>
        <p style={{ color: '#9da0ad', lineHeight: 1.6 }}>
          Drop real Clerk keys into <code>.env.local</code> to enable {action}:
        </p>
        <pre
          style={{
            textAlign: 'left',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '1rem',
            borderRadius: 8,
            fontSize: '0.85rem',
            marginTop: '1rem',
            overflowX: 'auto',
          }}
        >
{`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...`}
        </pre>
        <p style={{ color: '#9da0ad', fontSize: '0.85rem', marginTop: '1rem' }}>
          Get free keys at <code>dashboard.clerk.com</code>.
        </p>
      </div>
    </main>
  );
}
