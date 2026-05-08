import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PainPoints } from './PainPoints';

describe('PainPoints', () => {
  it('renders the heading', () => {
    render(<PainPoints />);
    expect(screen.getByText(/The old way is broken/i)).toBeInTheDocument();
  });
  it('renders all 8 pain point chips', () => {
    render(<PainPoints />);
    expect(screen.getByText(/Manual SEO optimization/i)).toBeInTheDocument();
    expect(screen.getByText(/Content silos everywhere/i)).toBeInTheDocument();
    expect(screen.getByText(/No AI in the loop/i)).toBeInTheDocument();
    expect(screen.getByText(/Slow publish cycles/i)).toBeInTheDocument();
    expect(screen.getByText(/One-size-fits-all CMS/i)).toBeInTheDocument();
    expect(screen.getByText(/Headless = no intelligence/i)).toBeInTheDocument();
    expect(screen.getByText(/Tenant isolation hacks/i)).toBeInTheDocument();
    expect(screen.getByText(/Compliance afterthought/i)).toBeInTheDocument();
  });
});
