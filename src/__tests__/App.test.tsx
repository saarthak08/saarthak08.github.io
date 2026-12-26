import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import i18n from '../i18n'
import App from '../App'

describe('Portfolio App', () => {
  beforeEach(async () => {
    window.history.replaceState(null, '', '/')
    localStorage.clear()
    await i18n.changeLanguage('en')
  })

  it('renders the home hero with name and role', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Saarthak Gupta' })).toBeInTheDocument()
    expect(screen.getAllByText(/Software Engineer II @ Addepar/i).length).toBeGreaterThanOrEqual(1)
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

  it('renders the experience page with Addepar and Hatio roles', async () => {
    window.history.replaceState(null, '', '/experience')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Experience' })).toBeInTheDocument()
    expect(screen.getByText('Addepar Inc.')).toBeInTheDocument()
    expect(document.title).toBe('Experience — Saarthak Gupta')
  })

  it('renders the posts page and toggles bookmark locally', async () => {
    window.history.replaceState(null, '', '/posts')
    render(<App />)
    expect(
      await screen.findByText(/Feature Flags in Spring Boot using Aspect-Oriented Programming/i),
    ).toBeInTheDocument()
    expect(document.title).toBe('Posts — Saarthak Gupta')

    const bmBtn = screen.getByRole('button', { name: /Bookmark Feature Flags/i })
    fireEvent.click(bmBtn)
    expect(JSON.parse(localStorage.getItem('bookmarks') || '[]')).toContain(
      'feature-flags-in-spring-boot-using-aop',
    )

    fireEvent.click(screen.getByRole('button', { name: /Remove bookmark for Feature Flags/i }))
    expect(JSON.parse(localStorage.getItem('bookmarks') || '[]')).toEqual([])
  })

  it('redirects legacy #/blog route to /posts', async () => {
    window.location.hash = '#/blog'
    render(<App />)
    expect(
      await screen.findByText(/Feature Flags in Spring Boot using Aspect-Oriented Programming/i),
    ).toBeInTheDocument()
    expect(window.location.pathname).toBe('/posts')
  })

  it('renders saved bookmarks on account page', async () => {
    localStorage.setItem('bookmarks', JSON.stringify(['feature-flags-in-spring-boot-using-aop']))
    window.history.replaceState(null, '', '/account')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Account' })).toBeInTheDocument()
    expect(
      screen.getByText(/Feature Flags in Spring Boot using Aspect-Oriented Programming/i),
    ).toBeInTheDocument()
  })

  it('filters projects by category', async () => {
    window.history.replaceState(null, '', '/projects')
    render(<App />)
    expect(await screen.findByText('Q-slope Calculator')).toBeInTheDocument()
    expect(screen.getByText('Decentralized eVoting dApp')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Blockchain' }))
    expect(screen.getByText('Decentralized eVoting dApp')).toBeInTheDocument()
    expect(screen.queryByText('Q-slope Calculator')).not.toBeInTheDocument()
  })

  it('renders the publications page with the 2025 paper', async () => {
    window.history.replaceState(null, '', '/publications')
    render(<App />)
    expect(
      await screen.findByText(/A multi-platform tool for modified Q-slope assessment/i),
    ).toBeInTheDocument()
  })

  it('renders the admin page (sign-in or setup notice)', async () => {
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    expect(
      await screen.findByRole('heading', { name: /^(Sign in|Firebase not configured)$/ }),
    ).toBeInTheDocument()
  })
})
