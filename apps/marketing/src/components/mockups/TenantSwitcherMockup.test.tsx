import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TenantSwitcherMockup } from './TenantSwitcherMockup';

describe('TenantSwitcherMockup', () => {
  it('lists multiple tenants with isolation indicators', () => {
    render(<TenantSwitcherMockup />);
    expect(screen.getByText('Praxiom')).toBeInTheDocument();
    expect(screen.getByText('Polaris')).toBeInTheDocument();
    expect(screen.getByText('Pulse')).toBeInTheDocument();
    expect(screen.getByText(/active/i)).toBeInTheDocument();
  });
});
