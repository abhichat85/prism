'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { TenantSwitcher } from './TenantSwitcher';

type NavItem = { href: string; icon: string; label: string; badge?: number };
type NavSection = { title: string; items: NavItem[] };

type TenantOption = { id: number; name: string; slug: string };

type SidebarUser = {
  id: number;
  email: string;
  name?: string;
  role: string;
};

function buildSections(briefBadge: number): NavSection[] {
  return [
    {
      title: 'Operator',
      items: [
        { href: '/dashboard/search', icon: '🔍', label: 'Search' },
        { href: '/dashboard/command', icon: '⚡', label: 'Command' },
        { href: '/dashboard/strategy', icon: '💡', label: 'Strategy' },
        { href: '/dashboard/agents', icon: '🤖', label: 'Agents' },
        { href: '/dashboard/jobs', icon: '🗂️', label: 'Agent runs' },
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
        { href: '/dashboard/posts', icon: '📄', label: 'Posts' },
        { href: '/dashboard/case-studies', icon: '📋', label: 'Case Studies' },
        { href: '/dashboard/docs', icon: '📖', label: 'Docs' },
        { href: '/dashboard/snippets', icon: '✂️', label: 'Snippets' },
        { href: '/dashboard/newsletters', icon: '📧', label: 'Newsletters' },
        { href: '/dashboard/distribution', icon: '📤', label: 'Distribution' },
        { href: '/dashboard/pages', icon: '📑', label: 'Pages' },
        { href: '/dashboard/media', icon: '🖼️', label: 'Media' },
        { href: '/dashboard/tags', icon: '🏷️', label: 'Tags' },
      ],
    },
    {
      title: 'Audience',
      items: [
        { href: '/dashboard/subscribers', icon: '👥', label: 'Subscribers' },
      ],
    },
    {
      title: 'Insights',
      items: [{ href: '/dashboard/analytics', icon: '📈', label: 'Analytics' }],
    },
  ];
}

export function Sidebar({
  briefBadge = 0,
  tenantName,
  tenantInitial,
  tenants = [],
  currentTenantId,
  user,
}: {
  briefBadge?: number;
  tenantName?: string;
  tenantInitial?: string;
  tenants?: TenantOption[];
  currentTenantId?: number;
  user?: SidebarUser;
}) {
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
  const initial = (user?.name ?? user?.email ?? '?').charAt(0).toUpperCase();
  const displayName = user?.name ?? user?.email?.split('@')[0] ?? 'Operator';

  return (
    <aside className="dash-sidebar" data-collapsed={collapsed ? 'true' : undefined}>
      <div className="dash-sidebar__top">
        {!collapsed && (
          <TenantSwitcher
            tenantName={tenantName}
            tenantInitial={tenantInitial}
            tenants={tenants}
            currentTenantId={currentTenantId}
          />
        )}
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
            {!collapsed && <div className="dash-sidebar__section-label">{section.title}</div>}
            {section.items.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`dash-sidebar__item ${active ? 'is-active' : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="dash-sidebar__icon" aria-hidden>{item.icon}</span>
                  {!collapsed && <span className="dash-sidebar__label">{item.label}</span>}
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
        {user && (
          <div className="dash-sidebar__operator" title={collapsed ? `${user.email} · ${user.role}` : undefined}>
            <span className="dash-sidebar__operator-avatar" aria-hidden>{initial}</span>
            {!collapsed && (
              <div className="dash-sidebar__operator-info">
                <div className="dash-sidebar__operator-name">{displayName}</div>
                <div className="dash-sidebar__operator-meta">
                  <span className={`pill pill--${user.role === 'admin' ? 'approved' : 'suggested'}`} style={{ fontSize: 9 }}>
                    {user.role}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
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
        <a
          href="/admin/logout?redirect=/admin/login"
          className="dash-sidebar__item"
          title={collapsed ? 'Sign out' : undefined}
        >
          <span className="dash-sidebar__icon" aria-hidden>↗</span>
          {!collapsed && <span className="dash-sidebar__label">Sign out</span>}
        </a>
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
