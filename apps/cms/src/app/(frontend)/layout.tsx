import '@prism/pulse/tokens.css';
import '@prism/pulse/reset.css';
import '@prism/pulse/animations.css';
import './globals.css';

import { ClerkProvider } from '@clerk/nextjs';
import { pulseFonts } from '@prism/pulse/fonts';
import { LenisProvider } from '@prism/pulse/LenisProvider';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'PRISM',
  description: 'Multi-tenant AI-native content operating system',
};

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
const CLERK_ENABLED = CLERK_KEY.startsWith('pk_') && !CLERK_KEY.includes('REPLACE_ME');

export default function RootLayout({ children }: { children: ReactNode }) {
  // suppressHydrationWarning tolerates browser-extension-injected attributes
  // (ColorZilla's `cz-shortcut-listen`, Grammarly's `data-gr-*`, etc.)
  const tree = (
    <html lang="en" className={pulseFonts.className} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );

  // When Clerk keys are real, wrap in ClerkProvider for sign-in/up + auth context.
  // Otherwise render plain HTML so dev still boots without setting up Clerk.
  return CLERK_ENABLED ? <ClerkProvider>{tree}</ClerkProvider> : tree;
}
