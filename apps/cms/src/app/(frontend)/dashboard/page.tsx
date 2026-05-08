import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Dashboard · PRISM',
};

/**
 * Dashboard root → redirect to /command (the operator's daily landing screen).
 * Auth gating is handled by middleware before this resolves.
 */
export default function DashboardIndex() {
  redirect('/dashboard/command');
}
