import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from './App'

describe('Portfolio App', () => {
  beforeEach(() => {
    window.location.hash = '#/'
    localStorage.clear()
  })

  it('renders the home hero with name and role', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Saarthak Gupta' })).toBeInTheDocument()
    expect(screen.getByText(/Software Engineer II @ Addepar/i)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Get in touch' })).toBeInTheDocument()
    expect(document.title).toBe('Saarthak Gupta — Software Engineer')
  })

  it('renders an accessible skip-to-content link', () => {
    render(<App />)
    const skipLink = screen.getByRole('link', { name: /Skip to content/i })
    expect(skipLink).toHaveAttribute('href', '#main-content')
  })

  it('toggles between dark and light themes', () => {
    render(<App />)
    const root = document.documentElement
    expect(root.classList.contains('dark')).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: /Switch to light mode/i }))
    expect(root.classList.contains('dark')).toBe(false)

    fireEvent.click(screen.getByRole('button', { name: /Switch to dark mode/i }))
    expect(root.classList.contains('dark')).toBe(true)
  })

  it('renders the experience page with Addepar and Hatio roles', () => {
    window.location.hash = '#/experience'
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Experience' })).toBeInTheDocument()
    expect(screen.getByText('Addepar Inc.')).toBeInTheDocument()
    expect(document.title).toBe('Experience — Saarthak Gupta')
  })

  it('renders the blog page with the DEV.to article', () => {
    window.location.hash = '#/blog'
    render(<App />)
    expect(
      screen.getByText(/Feature Flags in Spring Boot using Aspect-Oriented Programming/i),
    ).toBeInTheDocument()
    expect(document.title).toBe('Blog — Saarthak Gupta')
  })

  it('filters projects by category', () => {
    window.location.hash = '#/projects'
    render(<App />)
    expect(screen.getByText('Q-slope Calculator')).toBeInTheDocument()
    expect(screen.getByText('Decentralized eVoting dApp')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Blockchain' }))
    expect(screen.getByText('Decentralized eVoting dApp')).toBeInTheDocument()
    expect(screen.queryByText('Q-slope Calculator')).not.toBeInTheDocument()
  })

  it('renders the publications page with the 2025 paper', () => {
    window.location.hash = '#/publications'
    render(<App />)
    expect(
      screen.getByText(/A multi-platform tool for modified Q-slope assessment/i),
    ).toBeInTheDocument()
  })

  it('renders a setup notice on admin when Firebase is not configured', () => {
    window.location.hash = '#/admin'
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Firebase not configured' })).toBeInTheDocument()
  })
})
