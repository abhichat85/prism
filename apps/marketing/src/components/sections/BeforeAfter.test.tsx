import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BeforeAfter } from './BeforeAfter';

describe('BeforeAfter', () => {
  it('renders the heading', () => {
    render(<BeforeAfter />);
    expect(screen.getByText(/Traditional CMS vs/i)).toBeInTheDocument();
  });
  it('renders both workflow totals', () => {
    render(<BeforeAfter />);
    expect(screen.getByText(/5\+ hours, 3 people, 6 tools/i)).toBeInTheDocument();
    expect(screen.getByText(/4 minutes, 1 person, 1 tool/i)).toBeInTheDocument();
  });
});
