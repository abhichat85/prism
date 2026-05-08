import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PhaseRow } from './components/PhaseRow';

describe('PhaseRow', () => {
  it('renders the phase title', () => {
    render(<PhaseRow phase={1} title="Foundation" description="Payload v3, PostgreSQL, multi-tenant." />);
    expect(screen.getByText('Foundation')).toBeInTheDocument();
    expect(screen.getByText(/Phase 1/)).toBeInTheDocument();
  });
});
