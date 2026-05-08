import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AgentActivityMockup } from './AgentActivityMockup';

describe('AgentActivityMockup', () => {
  it('shows all 8 content pipeline agents', () => {
    render(<AgentActivityMockup />);
    expect(screen.getByText(/Research Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Writer Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Editor Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Brand Voice Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Fact-Check Agent/)).toBeInTheDocument();
    expect(screen.getByText(/SEO Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Headline Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Image Agent/)).toBeInTheDocument();
  });
});
