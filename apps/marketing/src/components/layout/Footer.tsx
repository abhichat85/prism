import Link from 'next/link';
import { Chip } from '@/components/ui/Chip';

const PRODUCT_LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/pricing', label: 'Pricing' },
  { href: 'https://docs.praxiomai.xyz', label: 'Docs', external: true },
  { href: '/contact', label: 'Contact' },
];

const RESOURCE_LINKS = [
  { href: '/blog', label: 'Blog' },
  { href: '/case-studies', label: 'Case Studies' },
  { href: '/about', label: 'About' },
];

const LEGAL_LINKS = [
  { href: '/legal/privacy', label: 'Privacy' },
  { href: '/legal/terms', label: 'Terms' },
];

const SUITE = [
  { name: 'Praxiom', href: 'https://www.praxiomai.xyz' },
  { name: 'Polaris', href: 'https://polaris.praxiomai.xyz' },
  { name: 'Pulse',   href: 'https://pulse.praxiomai.xyz' },
  { name: 'Pylon',   href: 'https://pylon.praxiomai.xyz' },
];

export function Footer() {
  return (
    <footer className="bg-surface-1 border-t border-[var(--pulse-border)] px-10 py-14">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10 max-w-7xl mx-auto">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-md bg-indigo grid place-items-center text-xs font-extrabold text-white">
              P
            </div>
            <div className="text-sm font-bold text-text-1">PRISM</div>
          </div>
          <p className="text-[11px] text-text-3 mb-4 leading-relaxed">
            The AI-native content operating system. Part of the Praxiom Suite.
          </p>
          <div className="space-y-1.5">
            <div className="text-[10px] text-text-3 uppercase tracking-wider mb-2">Praxiom Suite</div>
            {SUITE.map((p) => (
              <a key={p.name} href={p.href} className="block text-[12px] text-text-2 hover:text-text-1">
                {p.name}
              </a>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-text-3 uppercase tracking-wider mb-3">Product</div>
          <ul className="space-y-2">
            {PRODUCT_LINKS.map((link) => (
              <li key={link.href}>
                {link.external ? (
                  <a href={link.href} className="text-[12px] text-text-2 hover:text-text-1" target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                ) : (
                  <Link href={link.href} className="text-[12px] text-text-2 hover:text-text-1">
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="text-[10px] text-text-3 uppercase tracking-wider mb-3">Resources</div>
          <ul className="space-y-2">
            {RESOURCE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[12px] text-text-2 hover:text-text-1">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="text-[10px] text-text-3 uppercase tracking-wider mb-3">Legal</div>
          <ul className="space-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[12px] text-text-2 hover:text-text-1">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-[var(--pulse-border)] flex flex-wrap items-center justify-between gap-4">
        <div className="text-[11px] text-text-3">
          © {new Date().getFullYear()} Praxiom. Built with PRISM.
        </div>
        <Chip state="stable">v1.0.0 · stable</Chip>
      </div>
    </footer>
  );
}
