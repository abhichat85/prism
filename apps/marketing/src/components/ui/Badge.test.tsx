import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders the label', () => {
    render(<Badge>AI-NATIVE</Badge>);
    expect(screen.getByText('AI-NATIVE')).toBeInTheDocument();
  });

  it('renders a pulsing dot when pulse=true', () => {
    render(<Badge pulse>Live</Badge>);
    expect(screen.getByTestId('badge-dot')).toHaveClass('pulse-dot');
  });

  it('applies green tone for status', () => {
    render(<Badge tone="green">stable</Badge>);
    expect(screen.getByText('stable').parentElement?.className).toMatch(/text-status-green/);
  });
});
