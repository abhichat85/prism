import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WhileYouSleep } from './WhileYouSleep';

describe('WhileYouSleep', () => {
  it('renders the heading', () => {
    render(<WhileYouSleep />);
    expect(screen.getByText(/PRISM works while you sleep/i)).toBeInTheDocument();
  });
  it('renders all three autonomous system cards', () => {
    render(<WhileYouSleep />);
    expect(screen.getByText(/Nightly Strategy Scan/i)).toBeInTheDocument();
    expect(screen.getByText(/Auto-Distribution/i)).toBeInTheDocument();
    expect(screen.getByText(/Continuous Optimization/i)).toBeInTheDocument();
  });
  it('mentions the cron default schedule', () => {
    render(<WhileYouSleep />);
    expect(screen.getByText(/0 6 \* \* \* UTC/)).toBeInTheDocument();
  });
});
