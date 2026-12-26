import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockAddDoc = vi.fn().mockResolvedValue({ id: 'new-id' })
const mockUpdateDoc = vi.fn().mockResolvedValue(undefined)
const mockDeleteDoc = vi.fn().mockResolvedValue(undefined)
const mockSetDoc = vi.fn().mockResolvedValue(undefined)
const mockGetDoc = vi.fn()
const mockGetDocs = vi.fn()

vi.mock('../firebase', () => ({
  db: {},
  isFirebaseConfigured: true,
}))

vi.mock('firebase/firestore', () => ({
  addDoc: (...a: unknown[]) => mockAddDoc(...a),
  collection: (_db: unknown, ...parts: string[]) => parts.join('/'),
  deleteDoc: (...a: unknown[]) => mockDeleteDoc(...a),
  doc: (_db: unknown, ...parts: string[]) => parts.join('/'),
  getDoc: (...a: unknown[]) => mockGetDoc(...a),
  getDocs: (...a: unknown[]) => mockGetDocs(...a),
  increment: (n: number) => n,
  orderBy: (...a: unknown[]) => a,
  query: (...a: unknown[]) => a,
  serverTimestamp: () => 'TS',
  setDoc: (...a: unknown[]) => mockSetDoc(...a),
  updateDoc: (...a: unknown[]) => mockUpdateDoc(...a),
  where: (...a: unknown[]) => a,
}))

import {
  addComment,
  addGuestbookEntry,
  deleteComment,
  deleteContactMessage,
  deleteGuestbookEntry,
  deleteNote,
  deletePost,
  fetchAllPostsAdmin,
  fetchAnalyticsSummary,
  fetchComments,
  fetchContactMessages,
  fetchGuestbookEntries,
  fetchNotes,
  fetchPostStats,
  fetchPublishedPosts,
  fetchUserBookmarks,
  incrementPostLike,
  incrementPostView,
  saveNote,
  savePost,
  saveUserBookmarks,
  submitContactMessage,
} from '../firebaseService'

describe('firebaseService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetDocs.mockResolvedValue({
      docs: [{ id: '1', data: () => ({ title: 'Hello', published: true }) }],
    })
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ views: 10, likes: 3, items: ['slug-a'], url: 'https://example.com/cv.pdf' }),
    })
  })

  it('submits, fetches, and deletes contact messages', async () => {
    await submitContactMessage({ name: ' A ', email: ' a@b.com ', message: ' Hi ' })
    expect(mockAddDoc).toHaveBeenCalledWith('messages', {
      name: 'A',
      email: 'a@b.com',
      message: 'Hi',
      createdAt: 'TS',
    })
    const msgs = await fetchContactMessages()
    expect(msgs).toHaveLength(1)
    await deleteContactMessage('1')
    expect(mockDeleteDoc).toHaveBeenCalledWith('messages/1')
  })

  it('creates, updates, fetches, and deletes posts', async () => {
    const id = await savePost({
      slug: 's',
      title: 'T',
      platform: 'Posts',
      date: '',
      readTime: '',
      url: '',
      excerpt: 'E',
      body: '# MD',
      tags: 'java, spring',
      highlights: 'h1\nh2',
      snippet: '',
      published: true,
    })
    expect(id).toBe('new-id')
    await savePost(
      {
        slug: 's',
        title: 'T2',
        platform: 'Posts',
        date: '',
        readTime: '',
        url: '',
        excerpt: 'E',
        body: '',
        tags: ['a'],
        highlights: ['b'],
        snippet: '',
        published: false,
      },
      'p1',
    )
    expect(mockUpdateDoc).toHaveBeenCalled()
    expect(await fetchPublishedPosts()).toHaveLength(1)
    expect(await fetchAllPostsAdmin()).toHaveLength(1)
    await deletePost('p1')
    expect(mockDeleteDoc).toHaveBeenCalledWith('posts/p1')
  })

  it('reads and increments post stats', async () => {
    expect(await fetchPostStats('slug')).toEqual({ views: 10, likes: 3 })
    mockGetDoc.mockResolvedValueOnce({ exists: () => false })
    expect(await fetchPostStats('missing')).toEqual({ views: 0, likes: 0 })
    await incrementPostView('slug')
    await incrementPostLike('slug')
    expect(mockSetDoc).toHaveBeenCalledTimes(2)
  })

  it('saves, fetches, and deletes private notes', async () => {
    const id = await saveNote({ title: 'Note', content: 'Body' })
    expect(id).toBe('new-id')
    await saveNote({ title: 'Note 2', content: 'Updated' }, 'n1')
    expect(mockUpdateDoc).toHaveBeenCalled()
    expect(await fetchNotes()).toHaveLength(1)
    await deleteNote({ id: 'n1' })
    expect(mockDeleteDoc).toHaveBeenCalledWith('notes/n1')
  })

  it('manages user bookmarks and post comments', async () => {
    expect(await fetchUserBookmarks('u1')).toEqual(['slug-a'])
    await saveUserBookmarks('u1', ['slug-a', 'slug-b'])
    expect(mockSetDoc).toHaveBeenCalled()
    expect(await fetchComments('s')).toHaveLength(1)
    await addComment({ slug: 's', uid: 'u1', authorName: 'Saarthak', text: ' Nice! ' })
    expect(mockAddDoc).toHaveBeenCalledWith('comments', {
      slug: 's',
      uid: 'u1',
      authorName: 'Saarthak',
      text: 'Nice!',
      parentId: null,
      createdAt: 'TS',
    })
    await deleteComment('c1')
    expect(mockDeleteDoc).toHaveBeenCalledWith('comments/c1')
  })

  it('manages guestbook entries and aggregates analytics summary', async () => {
    mockGetDocs.mockResolvedValueOnce({
      docs: [{ id: 'g1', data: () => ({ uid: 'u1', authorName: 'Alice', message: 'Hi!' }) }],
    })
    expect(await fetchGuestbookEntries()).toHaveLength(1)
    expect(await addGuestbookEntry({ uid: 'u1', authorName: 'Alice', message: 'Hey!' })).toBe(
      'new-id',
    )
    await deleteGuestbookEntry('g1')
    expect(mockDeleteDoc).toHaveBeenCalledWith('guestbook/g1')

    mockGetDocs
      .mockResolvedValueOnce({
        docs: [{ id: 'slug-1', data: () => ({ views: 10, likes: 2 }) }],
      })
      .mockResolvedValueOnce({
        docs: [
          {
            id: 'c1',
            data: () => ({ slug: 'slug-1', uid: 'u1', authorName: 'Alice', text: 'Great!' }),
          },
        ],
      })
      .mockResolvedValueOnce({
        docs: [{ id: 'g1', data: () => ({}) }],
      })

    const summary = await fetchAnalyticsSummary()
    expect(summary.totalViews).toBe(10)
    expect(summary.totalLikes).toBe(2)
    expect(summary.totalComments).toBe(1)
    expect(summary.totalGuestbook).toBe(1)
    expect(summary.topPosts[0].slug).toBe('slug-1')
  })
})
