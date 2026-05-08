import Link from 'next/link';

interface FooterLink {
  href: string;
  label: string;
  external?: boolean;
}

const COLUMNS: Array<{ heading: string; links: FooterLink[] }> = [
  {
    heading: 'Product',
    links: [
      { href: '/features', label: 'Features' },
      { href: '/agents', label: 'Agents' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/customers', label: 'Customers' },
    ],
  },
  {
    heading: 'Solutions',
    links: [
      { href: '/content-teams', label: 'For Content Teams' },
      { href: '/developers', label: 'For Developers' },
      { href: '/enterprise', label: 'For Enterprise' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { href: '/blog', label: 'Blog' },
      { href: '/case-studies', label: 'Case Studies' },
      { href: 'https://docs.praxiomai.xyz', label: 'Docs', external: true },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { href: '/legal/privacy', label: 'Privacy' },
      { href: '/legal/terms', label: 'Terms' },
      { href: '/about', label: 'About' },
    ],
  },
];

const SUITE = ['Praxiom', 'Polaris', 'Pulse', 'Einstein Labs', 'Pylon', 'Parallax'];

export function Footer() {
  return (
    <footer className="border-t border-[var(--pulse-border)] bg-surface-1">
      <div className="max-w-6xl mx-auto px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-10">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-md bg-indigo grid place-items-center text-xs font-extrabold text-white -tracking-widest">
                P
              </div>
              <div className="leading-none">
                <div className="text-sm font-bold text-text-1 tracking-wide">PRISM</div>
                <div className="text-[10px] text-text-3 tracking-wider mt-0.5">by Praxiom</div>
              </div>
            </Link>
            <p className="text-[13px] text-text-2 leading-relaxed max-w-xs">
              The AI-native CMS that writes, optimizes, and ships. Powering content for the Praxiom suite.
            </p>
            <div className="mt-6">
              <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2">The Praxiom Suite</div>
              <div className="flex flex-wrap gap-1.5">
                {SUITE.map((s) => (
                  <span
                    key={s}
                    className="text-[10px] px-2 py-0.5 rounded bg-surface-2 border border-[var(--pulse-border)] text-text-3"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <div className="text-[10px] uppercase tracking-widest text-text-3 mb-3 font-bold">{col.heading}</div>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.external ? (
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[13px] text-text-2 hover:text-text-1 transition-colors"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link
                        href={l.href}
                        className="text-[13px] text-text-2 hover:text-text-1 transition-colors"
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-6 border-t border-[var(--pulse-border)] flex flex-wrap items-center justify-between gap-4 text-[11px] text-text-3">
          <div>© {new Date().getFullYear()} Praxiom. All rights reserved.</div>
          <div className="flex items-center gap-2">
            <span className="pulse-dot inline-block w-1.5 h-1.5 rounded-full bg-indigo" />
            <span className="font-semibold tracking-wide">Built with PRISM</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
