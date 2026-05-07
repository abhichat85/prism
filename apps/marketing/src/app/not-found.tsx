import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="px-10 py-32 max-w-2xl mx-auto text-center">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          404
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-4 leading-tight">
          Page not <span className="accent">found.</span>
        </h1>
        <p className="text-[15px] text-text-2 mb-8">
          The page you're looking for either moved or never existed.
        </p>
        <Button href="/">← Back to home</Button>
      </main>
      <Footer />
    </>
  );
}
