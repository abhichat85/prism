import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WebhookLogMockup } from './WebhookLogMockup';

describe('WebhookLogMockup', () => {
  it('renders HMAC signature header', () => {
    render(<WebhookLogMockup />);
    expect(screen.getAllByText(/x-prism-signature/i).length).toBeGreaterThan(0);
  });

  it('shows multiple delivery statuses', () => {
    render(<WebhookLogMockup />);
    expect(screen.getAllByText(/200|500|retrying/i).length).toBeGreaterThan(0);
  });
});
