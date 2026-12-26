import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

const mockState: { user: Record<string, unknown> | null } = { user: null }
const mockSignInWithPopup = vi.fn().mockResolvedValue(undefined)
const mockSignOut = vi.fn().mockResolvedValue(undefined)
const mockSavePost = vi.fn().mockResolvedValue('p1')
const mockDeletePost = vi.fn().mockResolvedValue(undefined)
const mockSaveNote = vi.fn().mockResolvedValue('n1')
const mockDeleteNote = vi.fn().mockResolvedValue(undefined)
const mockDeleteMessage = vi.fn().mockResolvedValue(undefined)

vi.mock('../../lib/firebase', () => ({
  ADMIN_EMAIL: 'saarthakgupta08@gmail.com',
  auth: {},
  googleProvider: {},
  isFirebaseConfigured: true,
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_auth: unknown, cb: (u: unknown) => void) => {
    cb(mockState.user)
    return () => {}
  },
  signInWithPopup: (...a: unknown[]) => mockSignInWithPopup(...a),
  signOut: (...a: unknown[]) => mockSignOut(...a),
}))

vi.mock('../../lib/firebaseService', () => ({
  fetchAllPostsAdmin: vi
    .fn()
    .mockResolvedValue([
      { id: 'p1', slug: 's1', title: 'Existing Post', excerpt: 'E', body: '# Hi', published: true },
    ]),
  fetchContactMessages: vi
    .fn()
    .mockResolvedValue([{ id: 'm1', name: 'Alice', email: 'a@b.com', message: 'Hello' }]),
  fetchNotes: vi.fn().mockResolvedValue([{ id: 'n1', title: 'My Note', content: 'Secret' }]),
  fetchAnalyticsSummary: vi.fn().mockResolvedValue({
    totalViews: 120,
    totalLikes: 15,
    totalComments: 4,
    totalGuestbook: 3,
    topPosts: [{ slug: 's1', views: 120, likes: 15 }],
    recentComments: [{ id: 'c1', slug: 's1', uid: 'u1', authorName: 'Bob', text: 'Nice!' }],
  }),
  savePost: (...a: unknown[]) => mockSavePost(...a),
  deletePost: (...a: unknown[]) => mockDeletePost(...a),
  saveNote: (...a: unknown[]) => mockSaveNote(...a),
  deleteNote: (...a: unknown[]) => mockDeleteNote(...a),
  deleteContactMessage: (...a: unknown[]) => mockDeleteMessage(...a),
}))

import Admin from '../Admin'

describe('Admin CMS', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockState.user = null
  })

  it('prompts signed-out users to sign in with Google', () => {
    render(<Admin />)
    fireEvent.click(screen.getByRole('button', { name: /Sign in with Google/i }))
    expect(mockSignInWithPopup).toHaveBeenCalled()
  })

  it('denies access to unauthorized users', () => {
    mockState.user = { email: 'stranger@example.com', emailVerified: true }
    render(<Admin />)
    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Sign out/i }))
    expect(mockSignOut).toHaveBeenCalled()
  })

  it('denies access when admin email is not verified', () => {
    mockState.user = { email: 'saarthakgupta08@gmail.com', emailVerified: false }
    render(<Admin />)
    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
  })

  it('allows admin to manage posts, preview markdown, notes, and messages', async () => {
    mockState.user = { email: 'saarthakgupta08@gmail.com', emailVerified: true }
    render(<Admin />)
    expect(await screen.findByText('Existing Post')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Resume' })).not.toBeInTheDocument()

    // Markdown preview toggle
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }))
    expect(screen.getByText('Nothing to preview yet.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))

    // Edit & save post
    fireEvent.click(screen.getByRole('button', { name: 'Edit post' }))
    fireEvent.click(screen.getByRole('button', { name: /Update post/i }))
    await waitFor(() => expect(mockSavePost).toHaveBeenCalled())

    // Delete post
    fireEvent.click(screen.getByRole('button', { name: 'Delete post' }))
    await waitFor(() => expect(mockDeletePost).toHaveBeenCalledWith('p1'))

    // Switch to Private Notes tab
    fireEvent.click(screen.getByRole('button', { name: /Private Notes/i }))
    expect(screen.getByText('My Note')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Edit note' }))
    fireEvent.click(screen.getByRole('button', { name: /Update note/i }))
    await waitFor(() => expect(mockSaveNote).toHaveBeenCalled())
    fireEvent.click(screen.getByRole('button', { name: 'Delete note' }))
    await waitFor(() => expect(mockDeleteNote).toHaveBeenCalled())

    // Switch to Analytics tab
    fireEvent.click(screen.getByRole('button', { name: 'Analytics' }))
    expect(screen.getByText('120')).toBeInTheDocument()
    expect(screen.getByText('Top Posts')).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()

    // Switch to Messages tab
    fireEvent.click(screen.getByRole('button', { name: /Messages/i }))
    expect(screen.getByText('Alice')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete message' }))
    await waitFor(() => expect(mockDeleteMessage).toHaveBeenCalledWith('m1'))
  })
})
