import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FeaturesGrid } from './FeaturesGrid';

describe('FeaturesGrid', () => {
  it('renders all six pillars', () => {
    render(<FeaturesGrid />);
    expect(screen.getByText('AI Pipeline')).toBeInTheDocument();
    expect(screen.getByText('Multi-tenant')).toBeInTheDocument();
    expect(screen.getByText('Semantic Search')).toBeInTheDocument();
    expect(screen.getByText('Consumer SDK')).toBeInTheDocument();
    expect(screen.getByText('Distribution')).toBeInTheDocument();
    expect(screen.getByText('Audit & Security')).toBeInTheDocument();
  });

  it('renders the section heading', () => {
    render(<FeaturesGrid />);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });
});
