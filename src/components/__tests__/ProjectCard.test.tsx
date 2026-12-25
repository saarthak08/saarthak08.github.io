import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ProjectCard from '../ProjectCard'

const sampleProject = {
  name: 'q-slope-calculator',
  title: 'Q-slope Calculator',
  category: 'Mobile & Research',
  description: 'Cross-platform Flutter app for rock slope assessment.',
  tech: ['Flutter', 'Dart', 'Web', 'Android', 'Research'],
  stars: 2,
  language: 'Dart',
  featured: true,
  github: 'https://github.com/saarthak08/q-slope-calculator',
  demo: 'https://saarthak08.github.io/q-slope-calculator/',
  playStore: 'https://play.google.com/store/apps/details?id=in.sg.q_slope_calculator',
}

describe('ProjectCard', () => {
  it('renders project details, Web App, and Play Store links', () => {
    render(<ProjectCard project={sampleProject} showCategory maxTech={3} />)
    expect(screen.getByText('Mobile & Research')).toBeInTheDocument()
    expect(screen.getByText('Q-slope Calculator')).toBeInTheDocument()
    expect(screen.getByText('2★')).toBeInTheDocument()
    expect(screen.getByText('Flutter · Dart · Web')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Source' })).toHaveAttribute(
      'href',
      sampleProject.github,
    )
    expect(screen.getByRole('link', { name: /Web App/i })).toHaveAttribute(
      'href',
      sampleProject.demo,
    )
    expect(screen.getByRole('link', { name: /Play Store/i })).toHaveAttribute(
      'href',
      sampleProject.playStore,
    )
  })
})
