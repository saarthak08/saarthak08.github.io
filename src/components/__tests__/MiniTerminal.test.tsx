import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import MiniTerminal from '../MiniTerminal'

describe('MiniTerminal', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('runs help, unknown, skills, and clear commands', () => {
    render(<MiniTerminal />)
    const input = screen.getByLabelText('Terminal command input')

    fireEvent.change(input, { target: { value: 'help' } })
    fireEvent.submit(input.closest('form')!)
    expect(screen.getByText(/Core backend & cloud stack/i)).toBeInTheDocument()

    fireEvent.change(input, { target: { value: 'unknowncmd' } })
    fireEvent.submit(input.closest('form')!)
    expect(screen.getByText(/command not found: unknowncmd/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'skills' }))
    expect(screen.getByText(/Backend & Distributed Systems:/i)).toBeInTheDocument()

    fireEvent.change(input, { target: { value: 'clear' } })
    fireEvent.submit(input.closest('form')!)
    expect(screen.queryByText(/command not found/i)).not.toBeInTheDocument()
  })

  it('navigates when typing projects', () => {
    render(<MiniTerminal />)
    const input = screen.getByLabelText('Terminal command input')
    fireEvent.change(input, { target: { value: 'projects' } })
    fireEvent.submit(input.closest('form')!)
    expect(window.location.pathname).toBe('/projects')
  })
})
