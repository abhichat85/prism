import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReviewQueueMockup } from './ReviewQueueMockup';

describe('ReviewQueueMockup', () => {
  it('renders all four status states', () => {
    render(<ReviewQueueMockup />);
    expect(screen.getAllByText(/draft/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/in_review/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/approved/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/published/i).length).toBeGreaterThan(0);
  });
});
