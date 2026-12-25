import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

const mockState: { user: Record<string, unknown> | null } = { user: null }
const mockSignIn = vi.fn().mockResolvedValue(undefined)
const mockSignUp = vi.fn().mockResolvedValue(undefined)
const mockGoogle = vi.fn().mockResolvedValue(undefined)
const mockSignOut = vi.fn().mockResolvedValue(undefined)
const mockSendVerification = vi.fn().mockResolvedValue(undefined)
const mockUpdateProfile = vi.fn().mockResolvedValue(undefined)

vi.mock('../../lib/firebase', () => ({
  ADMIN_EMAIL: 'saarthakgupta08@gmail.com',
  auth: {
    get currentUser() {
      return mockState.user
    },
  },
  googleProvider: {},
  isFirebaseConfigured: true,
  trackEvent: vi.fn(),
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_a: unknown, cb: (u: unknown) => void) => {
    cb(mockState.user)
    return () => {}
  },
  signInWithEmailAndPassword: (...a: unknown[]) => mockSignIn(...a),
  createUserWithEmailAndPassword: (...a: unknown[]) => mockSignUp(...a),
  signInWithPopup: (...a: unknown[]) => mockGoogle(...a),
  signOut: (...a: unknown[]) => mockSignOut(...a),
  sendEmailVerification: (...a: unknown[]) => mockSendVerification(...a),
  updateProfile: (...a: unknown[]) => mockUpdateProfile(...a),
}))

vi.mock('../../lib/firebaseService', () => ({
  fetchUserBookmarks: vi.fn().mockResolvedValue(['Movies-Index']),
  saveUserBookmarks: vi.fn().mockResolvedValue(undefined),
}))

import Account from '../Account'

describe('Account page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    mockState.user = null
  })

  it('supports email login, signup toggle, and Google sign-in', async () => {
    render(<Account />)
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'u@test.com' } })
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: 'secret12' } })
    fireEvent.click(screen.getAllByRole('button', { name: 'Log in' })[1])
    await waitFor(() => expect(mockSignIn).toHaveBeenCalled())

    mockSignUp.mockResolvedValueOnce({ user: { uid: 'u2', email: 'u2@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))
    fireEvent.change(screen.getByPlaceholderText(/Display name/i), { target: { value: 'Alex' } })
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'u2@test.com' } })
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: 'secret12' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalled()
      expect(mockUpdateProfile).toHaveBeenCalled()
      expect(mockSendVerification).toHaveBeenCalled()
    })

    fireEvent.click(screen.getByRole('button', { name: /Continue with Google/i }))
    await waitFor(() => expect(mockGoogle).toHaveBeenCalled())
  })

  it('syncs and removes bookmarks when signed in, and updates display name', async () => {
    mockState.user = {
      uid: 'u1',
      email: 'u@test.com',
      displayName: 'User One',
      emailVerified: false,
      reload: vi.fn().mockResolvedValue(undefined),
    }
    render(<Account />)
    expect(await screen.findByText('Movies Index')).toBeInTheDocument()
    expect(screen.getByText('Unverified')).toBeInTheDocument()

    // Edit display name
    fireEvent.click(screen.getByRole('button', { name: /Edit display name/i }))
    fireEvent.change(screen.getByPlaceholderText('Display name'), {
      target: { value: 'Updated Name' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(mockUpdateProfile).toHaveBeenCalled())

    // Resend verification email
    fireEvent.click(screen.getByRole('button', { name: /Resend verification email/i }))
    await waitFor(() => expect(mockSendVerification).toHaveBeenCalled())

    // Remove bookmark
    fireEvent.click(screen.getByRole('button', { name: 'Remove Movies Index' }))
    expect(screen.queryByText('Movies Index')).not.toBeInTheDocument()

    // Sign out
    fireEvent.click(screen.getByRole('button', { name: /Sign out/i }))
    await waitFor(() => expect(mockSignOut).toHaveBeenCalled())
  })
})
