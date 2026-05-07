import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SocialProofStrip } from './SocialProofStrip';

describe('SocialProofStrip', () => {
  it('renders the trust label', () => {
    render(<SocialProofStrip />);
    expect(screen.getByText(/trusted by/i)).toBeInTheDocument();
  });

  it('renders all configured logos', () => {
    render(<SocialProofStrip logos={['Acme', 'Initech', 'Globex']} />);
    expect(screen.getByText('Acme')).toBeInTheDocument();
    expect(screen.getByText('Initech')).toBeInTheDocument();
    expect(screen.getByText('Globex')).toBeInTheDocument();
  });
});
