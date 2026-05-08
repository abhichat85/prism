import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ClientLogos } from './ClientLogos';

describe('ClientLogos', () => {
  it('renders the heading', () => {
    render(<ClientLogos />);
    expect(screen.getByText(/Powering content for/i)).toBeInTheDocument();
  });
  it('renders all 7 product names', () => {
    render(<ClientLogos />);
    expect(screen.getAllByText('Praxiom').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Polaris').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pulse').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Einstein Labs').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pylon').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Parallax').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Abhishek.dev').length).toBeGreaterThan(0);
  });
});
