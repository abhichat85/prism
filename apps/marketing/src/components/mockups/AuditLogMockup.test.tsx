import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuditLogMockup } from './AuditLogMockup';

describe('AuditLogMockup', () => {
  it('renders distinct actor types: human, agent, system', () => {
    render(<AuditLogMockup />);
    expect(screen.getAllByText(/human/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/agent/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/system/i).length).toBeGreaterThan(0);
  });
});
