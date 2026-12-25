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
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, isFirebaseConfigured, storage } from './firebase'

function requireDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.')
  }
  return db
}

function requireStorage() {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured.')
  }
  return storage
}

// ---------- Contact Messages ----------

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

// ---------- Blog Posts CMS ----------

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

export async function deletePost(id) {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, 'posts', id))
}

// ---------- Blog Post Stats ----------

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

// ---------- Private Admin Notes & Attachments ----------

export async function fetchNotes() {
  const firestore = requireDb()
  const q = query(collection(firestore, 'notes'), orderBy('updatedAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function saveNote(note, files = [], id = null) {
  const firestore = requireDb()
  let noteId = id
  const existingAttachments = Array.isArray(note.attachments) ? note.attachments : []

  if (!noteId) {
    const created = await addDoc(collection(firestore, 'notes'), {
      title: note.title.trim(),
      content: (note.content || '').trim(),
      attachments: existingAttachments,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    noteId = created.id
  }

  let uploaded = []
  if (files.length > 0) {
    const bucket = requireStorage()
    uploaded = await Promise.all(
      files.map(async (file) => {
        const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`
        const path = `notes/${noteId}/${safeName}`
        const fileRef = ref(bucket, path)
        await uploadBytes(fileRef, file)
        const url = await getDownloadURL(fileRef)
        return {
          name: file.name,
          path,
          url,
          size: file.size,
          type: file.type || 'application/octet-stream',
        }
      }),
    )
  }

  await updateDoc(doc(firestore, 'notes', noteId), {
    title: note.title.trim(),
    content: (note.content || '').trim(),
    attachments: [...existingAttachments, ...uploaded],
    updatedAt: serverTimestamp(),
  })

  return noteId
}

export async function deleteNote(note) {
  const firestore = requireDb()
  const attachments = Array.isArray(note.attachments) ? note.attachments : []

  if (attachments.length > 0 && storage) {
    await Promise.all(
      attachments.map((att) => deleteObject(ref(storage, att.path)).catch(() => {})),
    )
  }

  await deleteDoc(doc(firestore, 'notes', note.id))
}

// ---------- User Bookmarks ----------

export async function fetchUserBookmarks(uid) {
  if (!isFirebaseConfigured || !db || !uid) return []
  const snap = await getDoc(doc(db, 'users', uid, 'data', 'bookmarks'))
  if (!snap.exists()) return []
  return Array.isArray(snap.data().items) ? snap.data().items : []
}

export async function saveUserBookmarks(uid, items) {
  if (!isFirebaseConfigured || !db || !uid) return
  await setDoc(
    doc(db, 'users', uid, 'data', 'bookmarks'),
    { items, updatedAt: serverTimestamp() },
    { merge: true },
  )
}

// ---------- Blog Comments ----------

export async function fetchComments(slug) {
  if (!isFirebaseConfigured || !db) return []
  const q = query(
    collection(db, 'comments'),
    where('slug', '==', slug),
    orderBy('createdAt', 'asc'),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function addComment({ slug, uid, authorName, text }) {
  const firestore = requireDb()
  const refDoc = await addDoc(collection(firestore, 'comments'), {
    slug,
    uid,
    authorName: (authorName || 'Reader').slice(0, 100),
    text: text.trim(),
    createdAt: serverTimestamp(),
  })
  return refDoc.id
}

export async function deleteComment(id) {
  const firestore = requireDb()
  await deleteDoc(doc(firestore, 'comments', id))
}

// ---------- Resume Config (Firestore + optional Storage) ----------

export async function fetchResumeUrl(fallbackUrl) {
  if (!isFirebaseConfigured || !db) return fallbackUrl
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'resume'))
    if (snap.exists() && snap.data().url) {
      return snap.data().url
    }
  } catch {
    // fallback gracefully
  }
  return fallbackUrl
}

export async function saveResumeUrl(url) {
  const firestore = requireDb()
  await setDoc(
    doc(firestore, 'siteConfig', 'resume'),
    { url: url.trim(), updatedAt: serverTimestamp() },
    { merge: true },
  )
  return url.trim()
}

export async function uploadResumeFile(file) {
  const bucket = requireStorage()
  const fileRef = ref(bucket, 'site/Saarthak_Gupta_Resume.pdf')
  await uploadBytes(fileRef, file)
  const url = await getDownloadURL(fileRef)
  await saveResumeUrl(url)
  return url
}
