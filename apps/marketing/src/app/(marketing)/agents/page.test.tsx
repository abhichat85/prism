// apps/marketing/src/app/(marketing)/agents/page.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AgentCard } from './components/AgentCard';
import { InfraCard } from './components/InfraCard';

describe('AgentCard', () => {
  it('renders the agent name and model', () => {
    render(
      <AgentCard
        name="Research Agent"
        model="Claude Haiku"
        input="Content brief"
        output="{ findings, sources, summary }"
        role="First step — produces 5–10 findings"
      />
    );
    expect(screen.getByText('Research Agent')).toBeInTheDocument();
    expect(screen.getByText(/Claude Haiku/)).toBeInTheDocument();
  });
});

describe('InfraCard', () => {
  it('renders the card title', () => {
    render(<InfraCard title="Queue: pg-boss" body="6 job types" />);
    expect(screen.getByText('Queue: pg-boss')).toBeInTheDocument();
  });
});
