import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PersonaTabs } from './PersonaTabs';

describe('PersonaTabs', () => {
  it('renders all three tabs', () => {
    render(<PersonaTabs />);
    expect(screen.getByRole('tab', { name: /Content Teams/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Developers/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Enterprise/ })).toBeInTheDocument();
  });
  it('shows the Content Teams panel by default', () => {
    render(<PersonaTabs />);
    expect(screen.getByText(/AI pipeline.*review workflows/i)).toBeInTheDocument();
  });
  it('switches panel content when a different tab is clicked', () => {
    render(<PersonaTabs />);
    fireEvent.click(screen.getByRole('tab', { name: /Developers/ }));
    expect(screen.getByText(/SDK.*API.*architecture/i)).toBeInTheDocument();
  });
  it('renders the persona-specific CTA link', () => {
    render(<PersonaTabs />);
    expect(screen.getByRole('link', { name: /For Content Teams/ })).toHaveAttribute('href', '/content-teams');
  });
});
