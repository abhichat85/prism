import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { EkgLine } from './EkgLine';

describe('EkgLine', () => {
  it('renders an svg element', () => {
    const { container } = render(<EkgLine />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('renders a path with the ekg-draw animation class by default', () => {
    const { container } = render(<EkgLine />);
    const path = container.querySelector('svg path');
    expect(path).toHaveClass('ekg-draw');
  });

  it('omits the animation when animate=false', () => {
    const { container } = render(<EkgLine animate={false} />);
    const path = container.querySelector('svg path');
    expect(path).not.toHaveClass('ekg-draw');
  });
});
