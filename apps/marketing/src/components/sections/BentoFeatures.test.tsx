import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BentoFeatures } from './BentoFeatures';

describe('BentoFeatures', () => {
  it('renders the section heading', () => {
    render(<BentoFeatures />);
    expect(screen.getByText(/Built different/i)).toBeInTheDocument();
  });
  it('renders all 8 bento card titles', () => {
    render(<BentoFeatures />);
    expect(screen.getByText(/AI Pipeline/)).toBeInTheDocument();
    expect(screen.getByText(/Multi-Tenant/)).toBeInTheDocument();
    expect(screen.getByText(/Semantic Search/)).toBeInTheDocument();
    expect(screen.getByText(/Consumer SDK/)).toBeInTheDocument();
    expect(screen.getByText(/Review Workflow/)).toBeInTheDocument();
    expect(screen.getByText(/^Distribution$/)).toBeInTheDocument();
    expect(screen.getByText(/Audit & Security/)).toBeInTheDocument();
    expect(screen.getByText(/^Translation$/)).toBeInTheDocument();
  });
});
