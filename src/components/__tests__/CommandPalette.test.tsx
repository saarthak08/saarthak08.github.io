import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CommandPalette from '../CommandPalette'

describe('CommandPalette', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/')
    vi.clearAllMocks()
  })

  it('renders nothing when closed', () => {
    const { container } = render(
      <CommandPalette open={false} onClose={vi.fn()} theme="dark" onToggleTheme={vi.fn()} />,
    )
    expect(container.firstChild).toBeNull()
  })

  it('filters commands and navigates on click', () => {
    const onClose = vi.fn()
    render(<CommandPalette open onClose={onClose} theme="dark" onToggleTheme={vi.fn()} />)

    const input = screen.getByPlaceholderText(/Jump to page/i)
    fireEvent.change(input, { target: { value: 'Experience' } })
    fireEvent.click(screen.getByRole('button', { name: /Experience/i }))

    expect(window.location.pathname).toBe('/experience')
    expect(onClose).toHaveBeenCalled()
  })

  it('toggles theme via keyboard enter and closes on escape', () => {
    const onClose = vi.fn()
    const onToggleTheme = vi.fn()
    render(<CommandPalette open onClose={onClose} theme="dark" onToggleTheme={onToggleTheme} />)

    const input = screen.getByPlaceholderText(/Jump to page/i)
    fireEvent.change(input, { target: { value: 'light mode' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onToggleTheme).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()

    fireEvent.keyDown(input, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
