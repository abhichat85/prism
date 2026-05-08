import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geist = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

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
  themeColor: '#0d0d15',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning on <html> and <body> tolerates attributes
    // injected by browser extensions (ColorZilla's `cz-shortcut-listen`,
    // Grammarly's `data-gr-*`, etc.) without spamming the console.
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
