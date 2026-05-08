import '@prism/pulse/tokens.css';
import '@prism/pulse/reset.css';
import '@prism/pulse/animations.css';
import './globals.css';

import type { Metadata, Viewport } from 'next';
import { pulseFonts } from '@prism/pulse/fonts';
import { LenisProvider } from '@prism/pulse/LenisProvider';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://prism.praxiomai.xyz'),
  title: {
    default: 'PRISM — The AI-native content operating system',
    template: '%s · PRISM',
  },
  description:
    'PRISM is a multi-tenant CMS with 10 AI agents that research, write, edit, translate, and distribute content automatically. Built for AI-first teams.',
  applicationName: 'PRISM',
  authors: [{ name: 'Praxiom' }],
  openGraph: {
    title: 'PRISM — The AI-native content operating system',
    description:
      '10 AI agents. Multi-tenant publishing. pgvector semantic search. Ship content faster than your competitors can ideate.',
    type: 'website',
    siteName: 'PRISM',
    images: ['/og-default.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PRISM — The AI-native content operating system',
    description: 'Ship content faster than your competitors can ideate.',
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning on <html> and <body> tolerates attributes
    // injected by browser extensions (ColorZilla's `cz-shortcut-listen`,
    // Grammarly's `data-gr-*`, etc.) without spamming the console.
    <html lang="en" className={pulseFonts.className} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
