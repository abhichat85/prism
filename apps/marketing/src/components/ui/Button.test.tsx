import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Get started</Button>);
    expect(screen.getByRole('button', { name: 'Get started' })).toBeInTheDocument();
  });

  it('applies primary variant by default', () => {
    render(<Button>Click</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toMatch(/bg-indigo/);
  });

  it('applies ghost variant when specified', () => {
    render(<Button variant="ghost">Click</Button>);
    expect(screen.getByRole('button').className).toMatch(/bg-surface-2/);
  });

  it('applies outline variant when specified', () => {
    render(<Button variant="outline">Click</Button>);
    expect(screen.getByRole('button').className).toMatch(/text-indigo/);
  });

  it('applies size lg', () => {
    render(<Button size="lg">Click</Button>);
    expect(screen.getByRole('button').className).toMatch(/text-base/);
  });

  it('renders as <a> when href is provided', () => {
    render(<Button href="/start">Start</Button>);
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute('href', '/start');
  });
});
