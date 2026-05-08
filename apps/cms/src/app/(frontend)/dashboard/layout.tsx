import type { ReactNode } from 'react';
import { Sidebar } from './_components/Sidebar';
import './dashboard.css';

/**
 * Operator dashboard shell. Renders the sidebar + a flex column for
 * the topbar and content. Each page provides its own <Topbar /> in its render.
 */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="dash-shell">
      <Sidebar />
      <main className="dash-main">{children}</main>
    </div>
  );
}
