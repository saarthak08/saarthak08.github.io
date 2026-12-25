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
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from './firebase'

function requireDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.')
  }
  return db
}

export async function submitContactMessage({ name, email, message }) {
  const firestore = requireDb()
  await addDoc(collection(firestore, 'messages'), {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    createdAt: serverTimestamp(),
  })
}

export async function fetchContactMessages() {
  const firestore = requireDb()
  const q = query(collection(firestore, 'messages'), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function deleteContactMessage(id) {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, 'messages', id))
}

export async function fetchPublishedPosts() {
  if (!isFirebaseConfigured || !db) return []
  const q = query(
    collection(db, 'posts'),
    where('published', '==', true),
    orderBy('createdAt', 'desc'),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), source: 'firebase' }))
}

export async function fetchAllPostsAdmin() {
  const firestore = requireDb()
  const q = query(collection(firestore, 'posts'), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function savePost(post, id = null) {
  const firestore = requireDb()
  const payload = {
    slug: post.slug.trim(),
    title: post.title.trim(),
    platform: (post.platform || 'Blog').trim(),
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

  const ref = await addDoc(collection(firestore, 'posts'), {
    ...payload,
    createdAt: serverTimestamp(),
  })
  return ref.id
}

export async function deletePost(id) {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, 'posts', id))
}

export async function fetchPostStats(slug) {
  if (!isFirebaseConfigured || !db) return { views: 0, likes: 0 }
  const snap = await getDoc(doc(db, 'postStats', slug))
  if (!snap.exists()) return { views: 0, likes: 0 }
  const data = snap.data()
  return { views: data.views || 0, likes: data.likes || 0 }
}

export async function incrementPostView(slug) {
  if (!isFirebaseConfigured || !db) return
  await setDoc(doc(db, 'postStats', slug), { views: increment(1) }, { merge: true })
}

export async function incrementPostLike(slug) {
  if (!isFirebaseConfigured || !db) return
  await setDoc(doc(db, 'postStats', slug), { likes: increment(1) }, { merge: true })
}
