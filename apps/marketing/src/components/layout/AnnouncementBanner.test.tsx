import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AnnouncementBanner } from './AnnouncementBanner';

describe('AnnouncementBanner', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the announcement copy by default', () => {
    render(<AnnouncementBanner />);
    expect(screen.getByText(/Now powering 7 products across the Praxiom suite/i)).toBeInTheDocument();
  });

  it('hides after dismissal and persists in localStorage', () => {
    render(<AnnouncementBanner />);
    fireEvent.click(screen.getByLabelText(/dismiss/i));
    expect(screen.queryByText(/Now powering 7 products/)).not.toBeInTheDocument();
    expect(window.localStorage.getItem('prism-banner-dismissed')).toBe('v1');
  });

  it('stays hidden on remount when previously dismissed', () => {
    window.localStorage.setItem('prism-banner-dismissed', 'v1');
    render(<AnnouncementBanner />);
    expect(screen.queryByText(/Now powering 7 products/)).not.toBeInTheDocument();
  });
});
