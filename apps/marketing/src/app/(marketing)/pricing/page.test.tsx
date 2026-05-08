import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FaqItem } from './components/FaqItem';
import { PricingCards } from './components/PricingCards';

describe('FaqItem', () => {
  it('renders the question and answer', () => {
    render(<FaqItem q="Can I use my own LLM?" a="Yes, per-tenant agentConfig JSON." />);
    expect(screen.getByText(/Can I use my own LLM/)).toBeInTheDocument();
    expect(screen.getByText(/per-tenant agentConfig/)).toBeInTheDocument();
  });
});

describe('PricingCards', () => {
  it('renders billing toggle with Monthly and Annual labels', () => {
    render(<PricingCards />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
    expect(screen.getByText('Monthly')).toBeInTheDocument();
    expect(screen.getByText('Annual')).toBeInTheDocument();
  });

  it('shows Save 17% badge', () => {
    render(<PricingCards />);
    expect(screen.getByText('Save 17%')).toBeInTheDocument();
  });

  it('shows $199 monthly price by default', () => {
    render(<PricingCards />);
    expect(screen.getByText('$199')).toBeInTheDocument();
  });

  it('shows $166 annual price after toggling to annual', () => {
    render(<PricingCards />);
    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);
    expect(screen.getByText('$166')).toBeInTheDocument();
  });
});
