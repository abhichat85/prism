import { redirect } from 'next/navigation';

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
const CLERK_ENABLED = CLERK_KEY.startsWith('pk_') && !CLERK_KEY.includes('REPLACE_ME');

/**
 * CMS root.
 *   - Signed-in Clerk users → /dashboard (the product)
 *   - Anonymous users        → marketing site
 *
 * In dev, marketing lives at NEXT_PUBLIC_MARKETING_URL (default :3000).
 */
export default async function CmsRootPage() {
  if (CLERK_ENABLED) {
    // Lazy-import so the bundle doesn't pull Clerk runtime when keys aren't set.
    const { auth } = await import('@clerk/nextjs/server');
    const { userId } = await auth();
    if (userId) {
      redirect('/dashboard');
    }
  }

  const marketingUrl =
    process.env.NEXT_PUBLIC_MARKETING_URL ?? 'http://localhost:3000';
  redirect(marketingUrl);
}
