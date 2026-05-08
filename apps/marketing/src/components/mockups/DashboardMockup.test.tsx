import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DashboardMockup } from './DashboardMockup';

describe('DashboardMockup', () => {
  it('renders all 6 collection names in the sidebar', () => {
    render(<DashboardMockup />);
    expect(screen.getByText('Posts')).toBeInTheDocument();
    expect(screen.getByText('Newsletters')).toBeInTheDocument();
    expect(screen.getByText('Case Studies')).toBeInTheDocument();
    expect(screen.getByText('Docs')).toBeInTheDocument();
    expect(screen.getByText('Snippets')).toBeInTheDocument();
    expect(screen.getByText('Pages')).toBeInTheDocument();
  });

  it('renders status badges', () => {
    render(<DashboardMockup />);
    expect(screen.getAllByText(/published|in_review|draft/i).length).toBeGreaterThan(0);
  });
});
