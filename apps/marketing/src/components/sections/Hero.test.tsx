import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';

describe('Hero', () => {
  it('renders the new headline', () => {
    render(<Hero />);
    expect(screen.getByText(/The AI-native CMS that writes, optimizes, and/i)).toBeInTheDocument();
    expect(screen.getByText(/ships\./i)).toBeInTheDocument();
  });

  it('renders the new subtitle with the 6-second claim', () => {
    render(<Hero />);
    expect(screen.getByText(/10 AI agents\. One publishing pipeline\./)).toBeInTheDocument();
    expect(screen.getByText(/under 6 seconds/)).toBeInTheDocument();
  });

  it('renders both primary and secondary CTAs', () => {
    render(<Hero />);
    expect(screen.getByText(/Get started free/i)).toBeInTheDocument();
    expect(screen.getByText(/See how it works/i)).toBeInTheDocument();
  });

  it('embeds the dashboard mockup', () => {
    render(<Hero />);
    expect(screen.getByText('Posts')).toBeInTheDocument();
    expect(screen.getByText('Newsletters')).toBeInTheDocument();
  });
});
