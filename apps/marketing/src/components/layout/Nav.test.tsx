import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Nav } from './Nav';

describe('Nav', () => {
  it('shows the new Agents link on desktop', () => {
    render(<Nav />);
    expect(screen.getAllByText('Agents').length).toBeGreaterThan(0);
  });

  it('shows the new Customers link on desktop', () => {
    render(<Nav />);
    expect(screen.getAllByText('Customers').length).toBeGreaterThan(0);
  });

  it('shows a hidden mobile toggle button', () => {
    render(<Nav />);
    expect(screen.getByLabelText(/open menu/i)).toBeInTheDocument();
  });
});
