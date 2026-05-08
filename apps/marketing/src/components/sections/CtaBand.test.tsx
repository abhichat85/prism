import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CtaBand } from './CtaBand';

describe('CtaBand', () => {
  it('renders the new headline', () => {
    render(<CtaBand />);
    expect(screen.getByText(/Start building with/i)).toBeInTheDocument();
  });
  it('renders dual CTAs', () => {
    render(<CtaBand />);
    expect(screen.getByText(/Get started free/i)).toBeInTheDocument();
    expect(screen.getByText(/Book a demo/i)).toBeInTheDocument();
  });
});
