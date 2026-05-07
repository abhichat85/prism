import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CtaBand } from './CtaBand';

describe('CtaBand', () => {
  it('renders both CTAs', () => {
    render(<CtaBand />);
    expect(screen.getByRole('link', { name: /get started/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /book a demo/i })).toBeInTheDocument();
  });

  it('renders the headline', () => {
    render(<CtaBand />);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });
});
