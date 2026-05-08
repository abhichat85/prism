import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PillarSection } from './components/PillarSection';

describe('PillarSection', () => {
  it('renders the pillar title', () => {
    render(<PillarSection number={1} title="AI Content Pipeline" blurb="The heart of PRISM." />);
    expect(screen.getByText('AI Content Pipeline')).toBeInTheDocument();
    expect(screen.getByText(/The heart of PRISM/)).toBeInTheDocument();
  });
});
