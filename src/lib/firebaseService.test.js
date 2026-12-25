import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockAddDoc = vi.fn().mockResolvedValue({ id: 'new-id' })
const mockUpdateDoc = vi.fn().mockResolvedValue(undefined)
const mockDeleteDoc = vi.fn().mockResolvedValue(undefined)
const mockSetDoc = vi.fn().mockResolvedValue(undefined)
const mockGetDoc = vi.fn()
const mockGetDocs = vi.fn()
const mockUploadBytes = vi.fn().mockResolvedValue(undefined)
const mockGetDownloadURL = vi.fn().mockResolvedValue('https://example.com/file.pdf')
const mockDeleteObject = vi.fn().mockResolvedValue(undefined)

vi.mock('./firebase', () => ({
  db: {},
  storage: {},
  isFirebaseConfigured: true,
}))

vi.mock('firebase/firestore', () => ({
  addDoc: (...a) => mockAddDoc(...a),
  collection: (_db, ...parts) => parts.join('/'),
  deleteDoc: (...a) => mockDeleteDoc(...a),
  doc: (_db, ...parts) => parts.join('/'),
  getDoc: (...a) => mockGetDoc(...a),
  getDocs: (...a) => mockGetDocs(...a),
  increment: (n) => n,
  orderBy: (...a) => a,
  query: (...a) => a,
  serverTimestamp: () => 'TS',
  setDoc: (...a) => mockSetDoc(...a),
  updateDoc: (...a) => mockUpdateDoc(...a),
  where: (...a) => a,
}))

vi.mock('firebase/storage', () => ({
  deleteObject: (...a) => mockDeleteObject(...a),
  getDownloadURL: (...a) => mockGetDownloadURL(...a),
  ref: (_s, path) => path,
  uploadBytes: (...a) => mockUploadBytes(...a),
}))

import {
  addComment,
  deleteComment,
  deleteContactMessage,
  deleteNote,
  deletePost,
  fetchAllPostsAdmin,
  fetchComments,
  fetchContactMessages,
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
} from './firebaseService'

describe('firebaseService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetDocs.mockResolvedValue({
      docs: [{ id: '1', data: () => ({ title: 'Hello', published: true }) }],
    })
    mockGetDoc.mockResolvedValue({
      exists: () => true,
      data: () => ({ views: 10, likes: 3, items: ['slug-a'] }),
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

  it('creates, updates, fetches, and deletes blog posts', async () => {
    const id = await savePost({
      slug: 's',
      title: 'T',
      excerpt: 'E',
      body: '# MD',
      tags: 'java, spring',
      highlights: 'h1\nh2',
      published: true,
    })
    expect(id).toBe('new-id')
    await savePost(
      { slug: 's', title: 'T2', excerpt: 'E', tags: ['a'], highlights: ['b'], published: false },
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

  it('saves, fetches, and deletes private notes with attachments', async () => {
    const file = new File(['data'], 'doc.pdf', { type: 'application/pdf' })
    const id = await saveNote({ title: 'Note', content: 'Body' }, [file])
    expect(id).toBe('new-id')
    expect(mockUploadBytes).toHaveBeenCalled()
    expect(await fetchNotes()).toHaveLength(1)
    await deleteNote({ id: 'n1', attachments: [{ path: 'notes/n1/doc.pdf' }] })
    expect(mockDeleteObject).toHaveBeenCalled()
    expect(mockDeleteDoc).toHaveBeenCalledWith('notes/n1')
  })

  it('manages user bookmarks and blog comments', async () => {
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
      createdAt: 'TS',
    })
    await deleteComment('c1')
    expect(mockDeleteDoc).toHaveBeenCalledWith('comments/c1')
  })
})
