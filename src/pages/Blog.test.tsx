import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

const mockState: { user: Record<string, unknown> | null } = { user: null }
const mockIncrementLike = vi.fn().mockResolvedValue(undefined)
const mockAddComment = vi.fn().mockResolvedValue('c2')
const mockDeleteComment = vi.fn().mockResolvedValue(undefined)
const mockFetchComments = vi
  .fn()
  .mockResolvedValue([
    { id: 'c1', slug: 's-remote', uid: 'u1', authorName: 'Alice', text: 'Great!' },
  ])

vi.mock('../lib/firebase', () => ({
  ADMIN_EMAIL: 'saarthakgupta08@gmail.com',
  auth: {
    get currentUser() {
      return mockState.user
    },
  },
  isFirebaseConfigured: true,
  trackEvent: vi.fn(),
}))

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: (_a: unknown, cb: (u: unknown) => void) => {
    cb(mockState.user)
    return () => {}
  },
}))

vi.mock('../lib/firebaseService', () => ({
  fetchPublishedPosts: vi.fn().mockResolvedValue([
    {
      slug: 's-remote',
      title: 'Remote Markdown Post',
      platform: 'Blog',
      date: 'Dec 2026',
      readTime: '3 min',
      tags: ['java'],
      excerpt: 'Remote summary',
      body: 'Hello **markdown** world',
      highlights: ['Point A'],
      snippet: 'int x = 1;',
    },
  ]),
  fetchPostStats: vi.fn().mockResolvedValue({ views: 42, likes: 5 }),
  incrementPostView: vi.fn().mockResolvedValue(undefined),
  incrementPostLike: (...a: unknown[]) => mockIncrementLike(...a),
  fetchComments: (...a: unknown[]) => mockFetchComments(...a),
  addComment: (...a: unknown[]) => mockAddComment(...a),
  deleteComment: (...a: unknown[]) => mockDeleteComment(...a),
  fetchUserBookmarks: vi.fn().mockResolvedValue([]),
  saveUserBookmarks: vi.fn().mockResolvedValue(undefined),
}))

import Blog from './Blog'

describe('Blog with Firebase mocked', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    mockState.user = {
      uid: 'u1',
      email: 'alice@test.com',
      displayName: 'Alice',
      emailVerified: true,
    }
  })

  it('merges remote posts, expands markdown body, likes, and posts/deletes comments', async () => {
    render(<Blog />)
    expect(await screen.findByText('Remote Markdown Post')).toBeInTheDocument()
    expect(screen.getAllByText('42').length).toBeGreaterThan(0)

    // Expand inline Markdown reader
    fireEvent.click(screen.getByRole('button', { name: /Read more/i }))
    expect(screen.getByText('markdown')).toBeInTheDocument()

    // Like post
    fireEvent.click(screen.getByRole('button', { name: 'Like Remote Markdown Post' }))
    await waitFor(() => expect(mockIncrementLike).toHaveBeenCalledWith('s-remote'))

    // Add comment
    const inputs = screen.getAllByPlaceholderText(/Write a comment/i)
    fireEvent.change(inputs[0], { target: { value: 'Nice post!' } })
    const submitBtns = screen.getAllByRole('button', { name: 'Post comment' })
    fireEvent.click(submitBtns[0])
    await waitFor(() => expect(mockAddComment).toHaveBeenCalled())

    // Delete own comment
    const delBtns = screen.getAllByRole('button', { name: 'Delete comment' })
    fireEvent.click(delBtns[0])
    await waitFor(() => expect(mockDeleteComment).toHaveBeenCalledWith('c1'))
  })
})
