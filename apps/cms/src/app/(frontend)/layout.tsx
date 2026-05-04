import type { ReactNode } from 'react';

export const metadata = {
  title: 'PRISM',
  description: 'Multi-tenant AI-native content operating system',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
