import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore'
import type {
  AnalyticsSummary,
  ContactMessage,
  GuestbookEntry,
  NoteFormData,
  Post,
  PostComment,
  PostFormData,
  PostStats,
  PrivateNote,
} from '../types'
import { db, isFirebaseConfigured } from './firebase'

function requireDb(): Firestore {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.')
  }
  return db
}

// ---------- Contact Messages ----------

export async function submitContactMessage({
  name,
  email,
  message,
}: {
  name: string
  email: string
  message: string
}) {
  const firestore = requireDb()
  await addDoc(collection(firestore, 'messages'), {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    createdAt: serverTimestamp(),
  })
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const firestore = requireDb()
  const q = query(collection(firestore, 'messages'), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }))
}

export async function deleteContactMessage(id: string) {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, 'messages', id))
}

// ---------- Posts CMS ----------

export async function fetchPublishedPosts(): Promise<Post[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(
    collection(db, 'posts'),
    where('published', '==', true),
    orderBy('createdAt', 'desc'),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Post, 'id'>), source: 'firebase' }))
}

export async function fetchAllPostsAdmin(): Promise<Post[]> {
  const firestore = requireDb()
  const q = query(collection(firestore, 'posts'), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Post, 'id'>) }))
}

export async function savePost(post: PostFormData, id: string | null = null): Promise<string> {
  const firestore = requireDb()
  const payload = {
    slug: post.slug.trim(),
    title: post.title.trim(),
    platform: (post.platform || 'Posts').trim(),
    date: (post.date || '').trim(),
    readTime: (post.readTime || '').trim(),
    tags: Array.isArray(post.tags)
      ? post.tags
      : String(post.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
    url: (post.url || '').trim(),
    excerpt: post.excerpt.trim(),
    body: (post.body || '').trim(),
    highlights: Array.isArray(post.highlights)
      ? post.highlights
      : String(post.highlights || '')
          .split('\n')
          .map((h) => h.trim())
          .filter(Boolean),
    snippet: (post.snippet || '').trim(),
    published: Boolean(post.published),
    updatedAt: serverTimestamp(),
  }

  if (id) {
    await updateDoc(doc(firestore, 'posts', id), payload)
    return id
  }

  const refDoc = await addDoc(collection(firestore, 'posts'), {
    ...payload,
    createdAt: serverTimestamp(),
  })
  return refDoc.id
}

export async function deletePost(id: string) {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, 'posts', id))
}

// ---------- Post Stats ----------

export async function fetchPostStats(slug: string): Promise<PostStats> {
  if (!isFirebaseConfigured || !db) return { views: 0, likes: 0 }
  const snap = await getDoc(doc(db, 'postStats', slug))
  if (!snap.exists()) return { views: 0, likes: 0 }
  const data = snap.data()
  return { views: (data.views as number) || 0, likes: (data.likes as number) || 0 }
}

export async function incrementPostView(slug: string) {
  if (!isFirebaseConfigured || !db) return
  await setDoc(doc(db, 'postStats', slug), { views: increment(1) }, { merge: true })
}

export async function incrementPostLike(slug: string) {
  if (!isFirebaseConfigured || !db) return
  await setDoc(doc(db, 'postStats', slug), { likes: increment(1) }, { merge: true })
}

// ---------- Private Admin Notes ----------

export async function fetchNotes(): Promise<PrivateNote[]> {
  const firestore = requireDb()
  const q = query(collection(firestore, 'notes'), orderBy('updatedAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PrivateNote, 'id'>) }))
}

export async function saveNote(note: NoteFormData, id: string | null = null): Promise<string> {
  const firestore = requireDb()
  const payload = {
    title: note.title.trim(),
    content: (note.content || '').trim(),
    updatedAt: serverTimestamp(),
  }

  if (id) {
    await updateDoc(doc(firestore, 'notes', id), payload)
    return id
  }

  const created = await addDoc(collection(firestore, 'notes'), {
    ...payload,
    createdAt: serverTimestamp(),
  })
  return created.id
}

export async function deleteNote(note: Pick<PrivateNote, 'id'>) {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, 'notes', note.id))
}

// ---------- User Bookmarks ----------

export async function fetchUserBookmarks(uid: string): Promise<string[]> {
  if (!isFirebaseConfigured || !db || !uid) return []
  const snap = await getDoc(doc(db, 'users', uid, 'data', 'bookmarks'))
  if (!snap.exists()) return []
  const items = snap.data().items
  return Array.isArray(items) ? (items as string[]) : []
}

export async function saveUserBookmarks(uid: string, items: string[]) {
  if (!isFirebaseConfigured || !db || !uid) return
  await setDoc(
    doc(db, 'users', uid, 'data', 'bookmarks'),
    { items, updatedAt: serverTimestamp() },
    { merge: true },
  )
}

// ---------- Post Comments ----------

export async function fetchComments(slug: string): Promise<PostComment[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(
    collection(db, 'comments'),
    where('slug', '==', slug),
    orderBy('createdAt', 'asc'),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PostComment, 'id'>) }))
}

export async function addComment({
  slug,
  uid,
  authorName,
  text,
  parentId = null,
}: {
  slug: string
  uid: string
  authorName: string
  text: string
  parentId?: string | null
}): Promise<string> {
  const firestore = requireDb()
  const refDoc = await addDoc(collection(firestore, 'comments'), {
    slug,
    uid,
    authorName: (authorName || 'Reader').slice(0, 100),
    text: text.trim(),
    parentId: parentId || null,
    createdAt: serverTimestamp(),
  })
  return refDoc.id
}

export async function deleteComment(id: string) {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, 'comments', id))
}

// ---------- Guestbook ----------

export async function fetchGuestbookEntries(): Promise<GuestbookEntry[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(collection(db, 'guestbook'), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GuestbookEntry, 'id'>) }))
}

export async function addGuestbookEntry({
  uid,
  authorName,
  message,
}: {
  uid: string
  authorName: string
  message: string
}): Promise<string> {
  const firestore = requireDb()
  const refDoc = await addDoc(collection(firestore, 'guestbook'), {
    uid,
    authorName: (authorName || 'Visitor').slice(0, 100),
    message: message.trim().slice(0, 500),
    createdAt: serverTimestamp(),
  })
  return refDoc.id
}

export async function deleteGuestbookEntry(id: string) {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, 'guestbook', id))
}

// ---------- Admin Analytics Summary ----------

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  const firestore = requireDb()
  const [statsSnap, commentsSnap, guestbookSnap] = await Promise.all([
    getDocs(collection(firestore, 'postStats')),
    getDocs(query(collection(firestore, 'comments'), orderBy('createdAt', 'desc'))),
    getDocs(collection(firestore, 'guestbook')),
  ])

  let totalViews = 0
  let totalLikes = 0
  const topPosts: Array<{ slug: string; views: number; likes: number }> = []

  for (const d of statsSnap.docs) {
    const data = d.data()
    const views = (data.views as number) || 0
    const likes = (data.likes as number) || 0
    totalViews += views
    totalLikes += likes
    topPosts.push({ slug: d.id, views, likes })
  }

  topPosts.sort((a, b) => b.views - a.views || b.likes - a.likes)

  const recentComments = commentsSnap.docs
    .slice(0, 10)
    .map((d) => ({ id: d.id, ...(d.data() as Omit<PostComment, 'id'>) }))

  return {
    totalViews,
    totalLikes,
    totalComments: commentsSnap.docs.length,
    totalGuestbook: guestbookSnap.docs.length,
    topPosts: topPosts.slice(0, 10),
    recentComments,
  }
}
