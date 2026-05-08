import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SecurityCard } from './components/SecurityCard';

describe('SecurityCard', () => {
  it('renders the card title', () => {
    render(<SecurityCard title="HMAC-SHA256 Webhooks" body="Signed on every delivery." />);
    expect(screen.getByText('HMAC-SHA256 Webhooks')).toBeInTheDocument();
  });
});
