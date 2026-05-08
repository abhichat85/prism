import { LenisProvider } from '@/components/layout/LenisProvider';
import { AnnouncementBanner } from '@/components/layout/AnnouncementBanner';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <LenisProvider>
      <AnnouncementBanner />
      <Nav />
      <main>{children}</main>
      <Footer />
    </LenisProvider>
  );
}
