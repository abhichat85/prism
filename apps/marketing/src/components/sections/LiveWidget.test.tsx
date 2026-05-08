import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LiveWidget, type LiveWidgetPost } from './LiveWidget';

const POSTS: LiveWidgetPost[] = [
  { id: 1, slug: 'a', title: 'First post', publishedAt: '2026-05-01T00:00:00Z', readingTime: 4 },
  { id: 2, slug: 'b', title: 'Second post', publishedAt: '2026-05-02T00:00:00Z', readingTime: 6 },
];

describe('LiveWidget', () => {
  it('renders the heading and dogfooding badge', () => {
    render(<LiveWidget posts={POSTS} />);
    expect(screen.getByText(/Live · Powered by PRISM/i)).toBeInTheDocument();
    expect(screen.getByText(/This page runs on/i)).toBeInTheDocument();
  });
  it('shows agent attribution copy', () => {
    render(<LiveWidget posts={POSTS} />);
    expect(screen.getByText(/Written by the Writer Agent/i)).toBeInTheDocument();
  });
  it('shows an SEO score for each post', () => {
    render(<LiveWidget posts={POSTS} />);
    expect(screen.getAllByText(/SEO/i).length).toBeGreaterThan(0);
  });
  it('renders empty state', () => {
    render(<LiveWidget posts={[]} />);
    expect(screen.getByText(/No posts yet/i)).toBeInTheDocument();
  });
});
