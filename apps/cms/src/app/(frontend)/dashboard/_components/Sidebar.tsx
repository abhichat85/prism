'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { TenantSwitcher } from './TenantSwitcher';

type NavItem = { href: string; icon: string; label: string; badge?: number };
type NavSection = { title: string; items: NavItem[] };

function buildSections(briefBadge: number): NavSection[] {
  return [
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
        {
          href: '/dashboard/briefs',
          icon: '📝',
          label: 'Briefs',
          badge: briefBadge > 0 ? briefBadge : undefined,
        },
        { href: '/dashboard/distribution', icon: '📤', label: 'Distribution' },
      ],
    },
    {
      title: 'Insights',
      items: [{ href: '/dashboard/analytics', icon: '📈', label: 'Analytics' }],
    },
  ];
}

/**
 * Operator-shell sidebar. Accepts briefBadge count from the async layout.
 * Supports collapse toggle persisted via localStorage.
 */
export function Sidebar({ briefBadge = 0, tenantName, tenantInitial }: { briefBadge?: number; tenantName?: string; tenantInitial?: string }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('dash-sidebar-collapsed');
    if (stored === 'true') setCollapsed(true);
  }, []);

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('dash-sidebar-collapsed', String(next));
      return next;
    });
  };

  const sections = buildSections(briefBadge);

  return (
    <aside className="dash-sidebar" data-collapsed={collapsed ? 'true' : undefined}>
      <div className="dash-sidebar__top">
        {!collapsed && <TenantSwitcher tenantName={tenantName} tenantInitial={tenantInitial} />}
        <button
          type="button"
          className="dash-sidebar__collapse-btn"
          onClick={toggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '›' : '‹'}
        </button>
      </div>
      <nav className="dash-sidebar__nav">
        {sections.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <div className="dash-sidebar__section-label">{section.title}</div>
            )}
            {section.items.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`dash-sidebar__item ${active ? 'is-active' : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="dash-sidebar__icon" aria-hidden>
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="dash-sidebar__label">{item.label}</span>
                  )}
                  {!collapsed && item.badge !== undefined && (
                    <span className="dash-sidebar__badge">{item.badge}</span>
                  )}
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
          title={collapsed ? 'Settings' : undefined}
        >
          <span className="dash-sidebar__icon" aria-hidden>⚙️</span>
          {!collapsed && <span className="dash-sidebar__label">Settings</span>}
        </Link>
        <Link
          href="/dashboard/settings?section=members"
          className={`dash-sidebar__item ${pathname?.startsWith('/dashboard/settings') && pathname?.includes('members') ? 'is-active' : ''}`}
          title={collapsed ? 'Account' : undefined}
        >
          <span className="dash-sidebar__icon" aria-hidden>👤</span>
          {!collapsed && <span className="dash-sidebar__label">Account</span>}
        </Link>
        <Link
          href="/admin"
          className="dash-sidebar__item"
          target="_blank"
          rel="noopener"
          title={collapsed ? 'Admin (editors)' : undefined}
        >
          <span className="dash-sidebar__icon" aria-hidden>📚</span>
          {!collapsed && <span className="dash-sidebar__label">Admin (editors)</span>}
        </Link>
      </div>
    </aside>
  );
}
