import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ModelTable } from './components/ModelTable';

const ROWS = [
  { agent: 'writer', provider: 'Anthropic', model: 'claude-sonnet-4-6' },
  { agent: 'image', provider: 'OpenAI', model: 'dall-e-3' },
];

describe('ModelTable', () => {
  it('renders agent model rows', () => {
    render(<ModelTable rows={ROWS} />);
    expect(screen.getByText('writer')).toBeInTheDocument();
    expect(screen.getByText('dall-e-3')).toBeInTheDocument();
  });
});
