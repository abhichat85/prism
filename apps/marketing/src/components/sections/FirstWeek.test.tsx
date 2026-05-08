import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FirstWeek } from './FirstWeek';

describe('FirstWeek', () => {
  it('renders the section heading', () => {
    render(<FirstWeek />);
    expect(screen.getByText(/Your first week with PRISM/i)).toBeInTheDocument();
  });
  it('renders all 5 days', () => {
    render(<FirstWeek />);
    expect(screen.getByText('Day 1')).toBeInTheDocument();
    expect(screen.getByText('Day 2')).toBeInTheDocument();
    expect(screen.getByText('Day 3')).toBeInTheDocument();
    expect(screen.getByText('Day 5')).toBeInTheDocument();
    expect(screen.getByText('Day 7')).toBeInTheDocument();
  });
});
