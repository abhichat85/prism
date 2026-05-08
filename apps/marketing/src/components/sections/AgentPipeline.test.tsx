import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AgentPipeline } from './AgentPipeline';

describe('AgentPipeline', () => {
  it('renders the section heading', () => {
    render(<AgentPipeline />);
    expect(screen.getByText(/You write a brief\. PRISM does the rest\./i)).toBeInTheDocument();
  });
  it('renders all 8 content pipeline agents in step rows', () => {
    render(<AgentPipeline />);
    expect(screen.getByText(/Research Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Writer Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Editor Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Brand Voice Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Fact-Check Agent/)).toBeInTheDocument();
    expect(screen.getByText(/SEO Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Headline Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Image Agent/)).toBeInTheDocument();
  });
  it('renders the 48-second total in the footer callout', () => {
    render(<AgentPipeline />);
    expect(screen.getByText(/48 seconds of autonomous work/i)).toBeInTheDocument();
  });
  it('has an anchor target for scroll-to behavior', () => {
    const { container } = render(<AgentPipeline />);
    expect(container.querySelector('#agent-pipeline')).not.toBeNull();
  });
});
