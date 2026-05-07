import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PricingTable } from './PricingTable';

describe('PricingTable', () => {
  it('renders all three tiers', () => {
    render(<PricingTable />);
    expect(screen.getByText('Starter')).toBeInTheDocument();
    expect(screen.getByText('Pro')).toBeInTheDocument();
    expect(screen.getByText('Enterprise')).toBeInTheDocument();
  });

  it('marks the Pro tier as highlighted', () => {
    render(<PricingTable />);
    const pro = screen.getByTestId('tier-pro');
    expect(pro.className).toMatch(/border-indigo|border-\[var\(--pulse-indigo-border\)\]/);
  });
});
