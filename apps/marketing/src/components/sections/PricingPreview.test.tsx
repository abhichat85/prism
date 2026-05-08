import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PricingPreview } from './PricingPreview';

describe('PricingPreview', () => {
  it('renders all three tiers', () => {
    render(<PricingPreview />);
    expect(screen.getByText('Starter')).toBeInTheDocument();
    expect(screen.getByText('Pro')).toBeInTheDocument();
    expect(screen.getByText('Enterprise')).toBeInTheDocument();
  });
  it('renders the prices', () => {
    render(<PricingPreview />);
    expect(screen.getByText(/\$0/)).toBeInTheDocument();
    expect(screen.getByText(/\$199/)).toBeInTheDocument();
    expect(screen.getByText(/Custom/)).toBeInTheDocument();
  });
  it('links to full pricing page', () => {
    render(<PricingPreview />);
    expect(screen.getByRole('link', { name: /See full pricing/ })).toHaveAttribute('href', '/pricing');
  });
});
