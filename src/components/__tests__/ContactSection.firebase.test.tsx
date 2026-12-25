import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

const mockSubmit = vi.fn().mockResolvedValue(undefined)

vi.mock('../../lib/firebase', () => ({
  isFirebaseConfigured: true,
}))

vi.mock('../../lib/firebaseService', () => ({
  submitContactMessage: (...a: unknown[]) => mockSubmit(...a),
}))

import ContactSection from '../ContactSection'

describe('ContactSection with Firebase mocked', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('submits contact form to Firestore and shows success message', async () => {
    render(<ContactSection />)
    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Bob' } })
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'bob@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText(/What would you like/i), {
      target: { value: 'Hi Saarthak!' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Send message/i }))

    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith({
        name: 'Bob',
        email: 'bob@example.com',
        message: 'Hi Saarthak!',
      })
      expect(screen.getByText(/Message sent/i)).toBeInTheDocument()
    })
  })

  it('shows error message when submission fails', async () => {
    mockSubmit.mockRejectedValueOnce(new Error('Network down'))
    render(<ContactSection />)
    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Bob' } })
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'bob@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText(/What would you like/i), {
      target: { value: 'Hi!' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Send message/i }))

    expect(await screen.findByText('Network down')).toBeInTheDocument()
  })
})
