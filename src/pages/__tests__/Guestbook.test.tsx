import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

const mockState: { user: Record<string, unknown> | null } = { user: null }
const mockAddEntry = vi.fn().mockResolvedValue('g2')
const mockDeleteEntry = vi.fn().mockResolvedValue(undefined)
const mockFetchEntries = vi
  .fn()
  .mockResolvedValue([{ id: 'g1', uid: 'u1', authorName: 'Alice', message: 'Awesome portfolio!' }])

vi.mock('../../lib/firebase', () => ({
  ADMIN_EMAIL: 'saarthakgupta08@gmail.com',
  auth: {},
  isFirebaseConfigured: true,
  trackEvent: vi.fn(),
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_a: unknown, cb: (u: unknown) => void) => {
    cb(mockState.user)
    return () => {}
  },
}))

vi.mock('../../lib/firebaseService', () => ({
  fetchGuestbookEntries: (...a: unknown[]) => mockFetchEntries(...a),
  addGuestbookEntry: (...a: unknown[]) => mockAddEntry(...a),
  deleteGuestbookEntry: (...a: unknown[]) => mockDeleteEntry(...a),
}))

import Guestbook from '../Guestbook'

describe('Guestbook page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockState.user = {
      uid: 'u1',
      email: 'alice@test.com',
      displayName: 'Alice',
      emailVerified: true,
    }
  })

  it('lists entries and lets verified users sign and delete own entries', async () => {
    render(<Guestbook />)
    expect(await screen.findByText('Awesome portfolio!')).toBeInTheDocument()

    fireEvent.change(screen.getByPlaceholderText(/Say hello/i), {
      target: { value: 'Great work on Temporal!' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Sign guestbook/i }))
    await waitFor(() =>
      expect(mockAddEntry).toHaveBeenCalledWith({
        uid: 'u1',
        authorName: 'Alice',
        message: 'Great work on Temporal!',
      }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Delete entry' }))
    await waitFor(() => expect(mockDeleteEntry).toHaveBeenCalledWith('g1'))
  })

  it('prompts unauthenticated visitors to sign in', async () => {
    mockState.user = null
    render(<Guestbook />)
    expect(await screen.findByText(/Sign in with a verified email/i)).toBeInTheDocument()
  })
})
