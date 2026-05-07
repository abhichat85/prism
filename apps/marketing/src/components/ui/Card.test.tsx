import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card } from './Card';

describe('Card', () => {
  it('renders title and body', () => {
    render(
      <Card title="AI Pipeline">
        <p>Ten agents working in sequence.</p>
      </Card>
    );
    expect(screen.getByRole('heading', { name: 'AI Pipeline' })).toBeInTheDocument();
    expect(screen.getByText('Ten agents working in sequence.')).toBeInTheDocument();
  });

  it('renders an icon when provided', () => {
    render(<Card title="X" icon={<span data-testid="icon">🤖</span>}>x</Card>);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('applies accent border when accent=true', () => {
    render(<Card title="X" accent>x</Card>);
    expect(screen.getByTestId('card-root').className).toMatch(/border-l-/);
  });
});
