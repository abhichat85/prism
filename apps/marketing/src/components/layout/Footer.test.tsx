import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('links to all 5 new pages', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: /^Agents$/ })).toHaveAttribute('href', '/agents');
    expect(screen.getByRole('link', { name: /^Customers$/ })).toHaveAttribute('href', '/customers');
    expect(screen.getByRole('link', { name: /Content Teams/ })).toHaveAttribute('href', '/content-teams');
    expect(screen.getByRole('link', { name: /Developers/ })).toHaveAttribute('href', '/developers');
    expect(screen.getByRole('link', { name: /Enterprise/ })).toHaveAttribute('href', '/enterprise');
  });

  it('renders the Built with PRISM badge', () => {
    render(<Footer />);
    expect(screen.getByText(/Built with PRISM/i)).toBeInTheDocument();
  });
});
