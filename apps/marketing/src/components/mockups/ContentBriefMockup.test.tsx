import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ContentBriefMockup } from './ContentBriefMockup';

describe('ContentBriefMockup', () => {
  it('renders the brief form fields', () => {
    render(<ContentBriefMockup />);
    expect(screen.getByText(/Topic/i)).toBeInTheDocument();
    expect(screen.getByText(/Target audience/i)).toBeInTheDocument();
    expect(screen.getByText(/Tone/i)).toBeInTheDocument();
    expect(screen.getByText(/Keywords/i)).toBeInTheDocument();
  });

  it('shows all 4 tone options', () => {
    render(<ContentBriefMockup />);
    expect(screen.getByText(/professional/i)).toBeInTheDocument();
    expect(screen.getByText(/conversational/i)).toBeInTheDocument();
    expect(screen.getByText(/technical/i)).toBeInTheDocument();
    expect(screen.getByText(/storytelling/i)).toBeInTheDocument();
  });
});
