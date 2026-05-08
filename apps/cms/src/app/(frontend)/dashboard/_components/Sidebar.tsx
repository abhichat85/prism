'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TenantSwitcher } from './TenantSwitcher';

type NavItem = { href: string; icon: string; label: string; badge?: string };
type NavSection = { title: string; items: NavItem[] };

const sections: NavSection[] = [
  {
    title: 'Operator',
    items: [
      { href: '/dashboard/command', icon: '⚡', label: 'Command' },
      { href: '/dashboard/strategy', icon: '💡', label: 'Strategy' },
      { href: '/dashboard/agents', icon: '🤖', label: 'Agents' },
    ],
  },
  {
    title: 'Content',
    items: [
      { href: '/dashboard/briefs', icon: '📝', label: 'Briefs' },
      { href: '/dashboard/distribution', icon: '📤', label: 'Distribution' },
    ],
  },
  {
    title: 'Insights',
    items: [{ href: '/dashboard/analytics', icon: '📈', label: 'Analytics' }],
  },
];

/**
 * Operator-shell sidebar. 220px wide, three grouped nav sections, tenant switcher
 * at the top, settings + admin escape-hatch at the bottom.
 */
export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="dash-sidebar">
      <div className="dash-sidebar__top">
        <TenantSwitcher />
      </div>
      <nav className="dash-sidebar__nav">
        {sections.map((section) => (
          <div key={section.title}>
            <div className="dash-sidebar__section-label">{section.title}</div>
            {section.items.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`dash-sidebar__item ${active ? 'is-active' : ''}`}
                >
                  <span className="dash-sidebar__icon" aria-hidden>{item.icon}</span>
                  <span className="dash-sidebar__label">{item.label}</span>
                  {item.badge && <span className="dash-sidebar__badge">{item.badge}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="dash-sidebar__bottom">
        <Link
          href="/dashboard/settings"
          className={`dash-sidebar__item ${pathname?.startsWith('/dashboard/settings') ? 'is-active' : ''}`}
        >
          <span className="dash-sidebar__icon" aria-hidden>⚙️</span>
          <span className="dash-sidebar__label">Settings</span>
        </Link>
        <Link href="/admin" className="dash-sidebar__item" target="_blank" rel="noopener">
          <span className="dash-sidebar__icon" aria-hidden>📚</span>
          <span className="dash-sidebar__label">Admin (editors)</span>
        </Link>
      </div>
    </aside>
  );
}
