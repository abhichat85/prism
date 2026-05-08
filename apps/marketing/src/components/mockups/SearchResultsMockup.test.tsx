import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SearchResultsMockup } from './SearchResultsMockup';

describe('SearchResultsMockup', () => {
  it('renders the search query', () => {
    render(<SearchResultsMockup />);
    expect(screen.getByText(/how does pgvector handle/i)).toBeInTheDocument();
  });

  it('renders cosine similarity scores', () => {
    render(<SearchResultsMockup />);
    expect(screen.getAllByText(/cos/i).length).toBeGreaterThan(0);
  });
});
