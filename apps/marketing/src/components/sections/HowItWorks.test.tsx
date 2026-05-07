import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HowItWorks } from './HowItWorks';

describe('HowItWorks', () => {
  it('renders all three steps', () => {
    render(<HowItWorks />);
    expect(screen.getByText('Create a brief')).toBeInTheDocument();
    expect(screen.getByText('AI pipeline runs')).toBeInTheDocument();
    expect(screen.getByText('Review and publish')).toBeInTheDocument();
  });

  it('renders step numbers 01, 02, 03', () => {
    render(<HowItWorks />);
    expect(screen.getByText('01')).toBeInTheDocument();
    expect(screen.getByText('02')).toBeInTheDocument();
    expect(screen.getByText('03')).toBeInTheDocument();
  });
});
