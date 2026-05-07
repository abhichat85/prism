import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LenisProvider } from './LenisProvider';

vi.mock('lenis', () => ({
  default: vi.fn().mockImplementation(() => ({
    raf: vi.fn(),
    destroy: vi.fn(),
  })),
}));

describe('LenisProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders its children', () => {
    render(
      <LenisProvider>
        <div data-testid="child">Hello</div>
      </LenisProvider>
    );
    expect(screen.getByTestId('child')).toHaveTextContent('Hello');
  });

  it('mounts a Lenis instance on client side', async () => {
    const lenis = await import('lenis');
    render(<LenisProvider><div /></LenisProvider>);
    expect(lenis.default).toHaveBeenCalledOnce();
  });
});
