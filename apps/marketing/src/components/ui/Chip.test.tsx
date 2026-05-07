import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Chip } from './Chip';

describe('Chip', () => {
  it('renders text content', () => {
    render(<Chip>v1.0.0 — stable</Chip>);
    expect(screen.getByText('v1.0.0 — stable')).toBeInTheDocument();
  });

  it('shows a green dot when state="stable"', () => {
    render(<Chip state="stable">v1.0.0</Chip>);
    expect(screen.getByTestId('chip-dot')).toHaveClass('bg-status-green');
  });

  it('shows an animated indigo dot when state="live"', () => {
    render(<Chip state="live">PRISM</Chip>);
    const dot = screen.getByTestId('chip-dot');
    expect(dot).toHaveClass('bg-indigo');
    expect(dot).toHaveClass('pulse-dot');
  });
});
