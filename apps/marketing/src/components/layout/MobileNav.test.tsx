import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileNav } from './MobileNav';

const LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/agents', label: 'Agents' },
];

describe('MobileNav', () => {
  it('is closed by default — drawer is not visible', () => {
    render(<MobileNav links={LINKS} ctaHref="https://cms" />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the drawer when the toggle is clicked', () => {
    render(<MobileNav links={LINKS} ctaHref="https://cms" />);
    fireEvent.click(screen.getByLabelText(/open menu/i));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Agents')).toBeInTheDocument();
  });

  it('closes the drawer on Escape key', () => {
    render(<MobileNav links={LINKS} ctaHref="https://cms" />);
    fireEvent.click(screen.getByLabelText(/open menu/i));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the drawer when a link is clicked', () => {
    render(<MobileNav links={LINKS} ctaHref="https://cms" />);
    fireEvent.click(screen.getByLabelText(/open menu/i));
    fireEvent.click(screen.getByText('Features'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
