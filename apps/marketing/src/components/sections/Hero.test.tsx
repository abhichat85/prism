import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';

describe('Hero', () => {
  it('renders the overline tag', () => {
    render(<Hero />);
    expect(screen.getByText(/PRISM \/ AI-NATIVE CMS/i)).toBeInTheDocument();
  });

  it('renders the headline with an indigo accent word', () => {
    render(<Hero />);
    expect(screen.getByText(/the content os that/i)).toBeInTheDocument();
    expect(screen.getByText(/ships\./i)).toBeInTheDocument();
  });

  it('renders both CTAs', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: /start building/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /live demo/i })).toBeInTheDocument();
  });

  it('renders the EKG svg', () => {
    const { container } = render(<Hero />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });
});
