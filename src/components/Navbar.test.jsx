import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import i18n from '../i18n'
import Navbar from './Navbar'

describe('Navbar', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    localStorage.clear()
  })

  it('toggles mobile navigation menu', () => {
    render(<Navbar route="home" theme="dark" onToggleTheme={vi.fn()} />)
    const toggle = screen.getByRole('button', { name: /Toggle menu/i })
    fireEvent.click(toggle)
    expect(screen.getByText('Download Resume (PDF)')).toBeInTheDocument()
    fireEvent.click(toggle)
    expect(screen.queryByText('Download Resume (PDF)')).not.toBeInTheDocument()
  })

  it('switches language between English and Hindi', () => {
    render(<Navbar route="home" theme="dark" onToggleTheme={vi.fn()} />)
    expect(screen.getByText('Projects')).toBeInTheDocument()

    const langBtn = screen.getByRole('button', { name: /Switch language/i })
    fireEvent.click(langBtn)
    expect(i18n.language).toBe('hi')
    expect(screen.getByText('प्रोजेक्ट्स')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /भाषा बदलें/i }))
    expect(i18n.language).toBe('en')
  })
})
