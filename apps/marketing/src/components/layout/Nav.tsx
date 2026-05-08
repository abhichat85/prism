import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MobileNav, type MobileNavLink } from './MobileNav';
import { CMS_URL } from '@/lib/constants';

const LINKS: MobileNavLink[] = [
  { href: '/features', label: 'Features' },
  { href: '/agents', label: 'Agents' },
  { href: '/customers', label: 'Customers' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/blog', label: 'Blog' },
  { href: 'https://docs.praxiomai.xyz', label: 'Docs', external: true },
];

export function Nav() {
  return (
    <nav className="sticky top-0 z-50 flex items-center gap-6 px-6 md:px-10 h-14 bg-[rgba(13,13,21,0.85)] backdrop-blur-xl border-b border-[var(--pulse-border)]">
      <Link href="/" className="flex items-center gap-2 group shrink-0">
        <div className="w-7 h-7 rounded-md bg-indigo grid place-items-center text-xs font-extrabold text-white -tracking-widest">
          P
        </div>
        <div className="leading-none">
          <div className="text-sm font-bold text-text-1 tracking-wide">PRISM</div>
          <div className="text-[10px] text-text-3 tracking-wider mt-0.5">by Praxiom</div>
        </div>
      </Link>

      <div className="hidden md:flex gap-5 ml-4">
        {LINKS.map((link) =>
          link.external ? (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="text-[13px] text-text-2 hover:text-text-1 transition-colors"
            >
              {link.label}
            </a>
          ) : (
            <Link
              key={link.href}
              href={link.href}
              className="text-[13px] text-text-2 hover:text-text-1 transition-colors"
            >
              {link.label}
            </Link>
          )
        )}
      </div>

      <div className="ml-auto hidden md:flex items-center gap-3">
        <Badge tone="indigo" pulse>
          AI-NATIVE CMS
        </Badge>
        <Button href={CMS_URL} size="sm">
          Get started →
        </Button>
      </div>

      <MobileNav links={LINKS} ctaHref={CMS_URL} />
    </nav>
  );
}
