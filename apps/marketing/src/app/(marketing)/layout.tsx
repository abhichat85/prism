import { LenisProvider } from '@/components/layout/LenisProvider';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <LenisProvider>
      <Nav />
      <main>{children}</main>
      <Footer />
    </LenisProvider>
  );
}
