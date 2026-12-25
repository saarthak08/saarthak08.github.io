import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, render, screen, fireEvent } from '@testing-library/react'
import i18n from '../../i18n'
import Navbar from '../Navbar'

describe('Navbar', () => {
  beforeEach(async () => {
    await act(async () => {
      await i18n.changeLanguage('en')
    })
    localStorage.clear()
  })

  it('toggles mobile navigation menu without resume download link', () => {
    render(<Navbar route="home" theme="dark" onToggleTheme={vi.fn()} />)
    const toggle = screen.getByRole('button', { name: /Toggle menu/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('link', { name: 'Sign in' })).toHaveLength(2)
    expect(screen.queryByText(/Resume/i)).not.toBeInTheDocument()

    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getAllByRole('link', { name: 'Sign in' })).toHaveLength(1)
  })

  it('links Posts to #/posts', () => {
    render(<Navbar route="posts" theme="dark" onToggleTheme={vi.fn()} />)
    const postsLink = screen.getByRole('link', { name: 'Posts' })
    expect(postsLink).toHaveAttribute('href', '#/posts')
  })

  it('switches language between English and Hindi', async () => {
    render(<Navbar route="home" theme="dark" onToggleTheme={vi.fn()} />)
    expect(screen.getByText('Projects')).toBeInTheDocument()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Switch language/i }))
    })
    expect(i18n.language).toBe('hi')
    expect(screen.getByText('प्रोजेक्ट्स')).toBeInTheDocument()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /भाषा बदलें/i }))
    })
    expect(i18n.language).toBe('en')
  })
})
