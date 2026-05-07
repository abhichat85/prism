import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('shows the brand mark', () => {
    render(<Footer />);
    expect(screen.getByText('PRISM')).toBeInTheDocument();
  });

  it('lists the Praxiom Suite product family', () => {
    render(<Footer />);
    ['Praxiom', 'Polaris', 'Pulse', 'Pylon'].forEach((name) => {
      expect(screen.getByText(name)).toBeInTheDocument();
    });
  });

  it('shows legal links', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/legal/privacy');
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/legal/terms');
  });

  it('shows a "Built with PRISM" dogfood line', () => {
    render(<Footer />);
    expect(screen.getByText(/built with prism/i)).toBeInTheDocument();
  });
});
