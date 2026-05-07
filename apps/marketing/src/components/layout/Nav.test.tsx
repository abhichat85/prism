import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Nav } from './Nav';

describe('Nav', () => {
  it('shows the PRISM brand mark and "by Praxiom" label', () => {
    render(<Nav />);
    expect(screen.getByText('PRISM')).toBeInTheDocument();
    expect(screen.getByText(/by praxiom/i)).toBeInTheDocument();
  });

  it('renders all primary nav links', () => {
    render(<Nav />);
    expect(screen.getByRole('link', { name: 'Features' })).toHaveAttribute('href', '/features');
    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
    expect(screen.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');
    expect(screen.getByRole('link', { name: 'Case Studies' })).toHaveAttribute('href', '/case-studies');
  });

  it('renders the "Get started" CTA', () => {
    render(<Nav />);
    expect(screen.getByRole('link', { name: /get started/i })).toBeInTheDocument();
  });
});
