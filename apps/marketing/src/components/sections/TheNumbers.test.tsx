import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TheNumbers } from './TheNumbers';

describe('TheNumbers', () => {
  it('renders all 7 metric values', () => {
    render(<TheNumbers />);
    expect(screen.getByText('48s')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('6s')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('∞')).toBeInTheDocument();
    expect(screen.getByText('24/7')).toBeInTheDocument();
    expect(screen.getByText('94')).toBeInTheDocument();
  });
  it('renders the heading', () => {
    render(<TheNumbers />);
    expect(screen.getByText(/The numbers/i)).toBeInTheDocument();
  });
});
