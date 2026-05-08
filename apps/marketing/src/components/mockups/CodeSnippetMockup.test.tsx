import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CodeSnippetMockup } from './CodeSnippetMockup';

describe('CodeSnippetMockup', () => {
  it('renders the provided code lines', () => {
    render(<CodeSnippetMockup title="example.ts" code={`const x = 1;\nconst y = 2;`} />);
    expect(screen.getByText(/const x = 1/)).toBeInTheDocument();
    expect(screen.getByText(/const y = 2/)).toBeInTheDocument();
  });
});
