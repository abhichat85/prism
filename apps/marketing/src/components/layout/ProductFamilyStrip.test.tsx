import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductFamilyStrip } from './ProductFamilyStrip';

describe('ProductFamilyStrip', () => {
  it('shows all five Praxiom Suite products', () => {
    render(<ProductFamilyStrip active="prism" />);
    expect(screen.getByText('Praxiom')).toBeInTheDocument();
    expect(screen.getByText('Polaris')).toBeInTheDocument();
    expect(screen.getByText('Pulse')).toBeInTheDocument();
    expect(screen.getByText('Pylon')).toBeInTheDocument();
    expect(screen.getByText(/Prism/)).toBeInTheDocument();
  });

  it('marks the active product visually', () => {
    render(<ProductFamilyStrip active="prism" />);
    const active = screen.getByText(/Prism/).closest('[data-product]');
    expect(active).toHaveAttribute('data-active', 'true');
  });

  it('renders the suite label', () => {
    render(<ProductFamilyStrip active="prism" />);
    expect(screen.getByText(/praxiom suite/i)).toBeInTheDocument();
  });
});
