import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LexicalRenderer } from './LexicalRenderer';

const sample = {
  root: {
    type: 'root',
    children: [
      { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'A heading', format: 0 }] },
      {
        type: 'paragraph',
        children: [
          { type: 'text', text: 'Hello ', format: 0 },
          { type: 'text', text: 'bold', format: 1 },
          { type: 'text', text: ' and ', format: 0 },
          { type: 'text', text: 'italic', format: 2 },
          { type: 'text', text: ' and ', format: 0 },
          { type: 'text', text: 'code()', format: 16 },
        ],
      },
      {
        type: 'list',
        listType: 'bullet',
        children: [
          { type: 'listitem', children: [{ type: 'text', text: 'one', format: 0 }] },
          { type: 'listitem', children: [{ type: 'text', text: 'two', format: 0 }] },
        ],
      },
      {
        type: 'paragraph',
        children: [
          {
            type: 'link',
            url: 'https://example.com',
            children: [{ type: 'text', text: 'a link', format: 0 }],
          },
        ],
      },
      { type: 'horizontalrule' },
      { type: 'quote', children: [{ type: 'text', text: 'a quote', format: 0 }] },
      { type: 'code', children: [{ type: 'text', text: 'const x = 1;', format: 0 }] },
    ],
  },
};

describe('LexicalRenderer', () => {
  it('renders a heading with correct tag', () => {
    render(<LexicalRenderer body={sample} />);
    expect(screen.getByRole('heading', { level: 2, name: 'A heading' })).toBeInTheDocument();
  });

  it('renders inline formatting (bold, italic, code)', () => {
    const { container } = render(<LexicalRenderer body={sample} />);
    expect(container.querySelector('strong')?.textContent).toBe('bold');
    expect(container.querySelector('em')?.textContent).toBe('italic');
    expect(container.querySelector('code')?.textContent).toContain('code()');
  });

  it('renders bullet lists', () => {
    render(<LexicalRenderer body={sample} />);
    expect(screen.getByText('one')).toBeInTheDocument();
    expect(screen.getByText('two')).toBeInTheDocument();
  });

  it('renders links with href and rel', () => {
    render(<LexicalRenderer body={sample} />);
    const link = screen.getByRole('link', { name: 'a link' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('rel', expect.stringMatching(/noopener/));
  });

  it('renders blockquote and horizontal rule', () => {
    const { container } = render(<LexicalRenderer body={sample} />);
    expect(container.querySelector('blockquote')).not.toBeNull();
    expect(container.querySelector('hr')).not.toBeNull();
  });

  it('returns null for empty body', () => {
    const { container } = render(<LexicalRenderer body={null} />);
    expect(container.firstChild).toBeNull();
  });
});
