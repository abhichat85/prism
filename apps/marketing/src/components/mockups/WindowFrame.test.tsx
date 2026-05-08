import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WindowFrame } from './WindowFrame';

describe('WindowFrame', () => {
  it('renders the title in the title bar', () => {
    render(<WindowFrame title="prism.app">child</WindowFrame>);
    expect(screen.getByText('prism.app')).toBeInTheDocument();
  });

  it('renders the children', () => {
    render(<WindowFrame title="x"><span>hello body</span></WindowFrame>);
    expect(screen.getByText('hello body')).toBeInTheDocument();
  });

  it('renders three traffic-light dots', () => {
    const { container } = render(<WindowFrame title="x">child</WindowFrame>);
    expect(container.querySelectorAll('[data-traffic-dot]')).toHaveLength(3);
  });
});
