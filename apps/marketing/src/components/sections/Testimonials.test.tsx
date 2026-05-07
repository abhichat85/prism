import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Testimonials } from './Testimonials';

describe('Testimonials', () => {
  it('renders at least one testimonial quote', () => {
    render(<Testimonials />);
    expect(screen.getAllByRole('blockquote').length).toBeGreaterThan(0);
  });

  it('renders author and role for each quote', () => {
    render(
      <Testimonials
        quotes={[{ quote: 'Great tool', author: 'Alice', role: 'CTO at Acme' }]}
      />
    );
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('CTO at Acme')).toBeInTheDocument();
  });
});
