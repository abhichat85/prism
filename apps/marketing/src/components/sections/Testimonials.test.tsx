import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Testimonials } from './Testimonials';

describe('Testimonials', () => {
  it('renders the section heading', () => {
    render(<Testimonials />);
    expect(screen.getByText(/Teams that ship with/i)).toBeInTheDocument();
  });
  it('attributes quotes to real Praxiom-suite projects', () => {
    render(<Testimonials />);
    expect(screen.getByText(/Polaris/)).toBeInTheDocument();
    expect(screen.getByText(/Pylon/)).toBeInTheDocument();
    expect(screen.getByText(/Praxiom/)).toBeInTheDocument();
    expect(screen.getByText(/Einstein Labs/)).toBeInTheDocument();
  });
  it('quotes reference specific PRISM features', () => {
    render(<Testimonials />);
    expect(screen.getByText(/Brand Voice/i)).toBeInTheDocument();
    expect(screen.getByText(/semantic search|pgvector/i)).toBeInTheDocument();
    expect(screen.getByText(/audit/i)).toBeInTheDocument();
  });
});
