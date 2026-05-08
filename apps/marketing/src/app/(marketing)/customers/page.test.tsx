import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProjectCard } from './components/ProjectCard';

describe('ProjectCard', () => {
  it('renders the project name and description', () => {
    render(
      <ProjectCard
        name="Praxiom"
        what="Product intelligence platform"
        usage="Heavy Strategy Agent use for competitive content"
        quote="The Strategy Agent generates briefs while we sleep."
        author="Abhishek Chatterjee"
        role="Founder"
      />
    );
    expect(screen.getByText('Praxiom')).toBeInTheDocument();
    expect(screen.getByText(/Product intelligence platform/)).toBeInTheDocument();
    expect(screen.getByText(/Strategy Agent generates briefs/)).toBeInTheDocument();
  });
});
