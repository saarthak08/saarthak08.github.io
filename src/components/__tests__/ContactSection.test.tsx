import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ContactSection from '../ContactSection'

describe('ContactSection', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders email CTA and copy button', () => {
    render(<ContactSection />)
    expect(screen.getByRole('heading', { name: 'Get in touch' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Email me/i })).toHaveAttribute(
      'href',
      'mailto:saarthakgupta08@gmail.com',
    )
    expect(screen.getByRole('button', { name: /Copy email/i })).toBeInTheDocument()
  })

  it('copies email to clipboard and shows confirmation', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })

    render(<ContactSection />)
    fireEvent.click(screen.getByRole('button', { name: /Copy email/i }))

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('saarthakgupta08@gmail.com')
      expect(screen.getByRole('button', { name: /Copied/i })).toBeInTheDocument()
    })
  })
})
