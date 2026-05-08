import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FeatureRow } from './components/FeatureRow';

describe('FeatureRow', () => {
  it('renders the feature title', () => {
    render(<FeatureRow title="AI Content Pipeline" blurb="Brief to review-ready in 48s" />);
    expect(screen.getByText('AI Content Pipeline')).toBeInTheDocument();
    expect(screen.getByText(/48s/)).toBeInTheDocument();
  });
});
