import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LiveWidget } from './LiveWidget';

describe('LiveWidget', () => {
  it('renders the dogfood headline', () => {
    render(<LiveWidget posts={[]} />);
    expect(screen.getAllByText(/powered by prism/i).length).toBeGreaterThan(0);
  });

  it('renders an empty state when no posts are passed', () => {
    render(<LiveWidget posts={[]} />);
    expect(screen.getByText(/no posts yet/i)).toBeInTheDocument();
  });

  it('renders post cards when posts are passed', () => {
    render(
      <LiveWidget
        posts={[
          { id: 1, slug: 'hello', title: 'Hello world', excerpt: 'first post', publishedAt: '2026-05-07T00:00:00Z', readingTime: 3 },
          { id: 2, slug: 'second', title: 'Second post', excerpt: 'and another', publishedAt: '2026-05-08T00:00:00Z', readingTime: 5 },
        ]}
      />
    );
    expect(screen.getByText('Hello world')).toBeInTheDocument();
    expect(screen.getByText('Second post')).toBeInTheDocument();
  });
});
