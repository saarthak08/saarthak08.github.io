import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { LogIn, LogOut, Pencil, Plus, Trash2 } from 'lucide-react'
import { ADMIN_EMAIL, auth, googleProvider, isFirebaseConfigured } from '../lib/firebase'
import {
  deleteContactMessage,
  deletePost,
  fetchAllPostsAdmin,
  fetchContactMessages,
  savePost,
} from '../lib/firebaseService'

const EMPTY_POST = {
  slug: '',
  title: '',
  platform: 'Blog',
  date: '',
  readTime: '5 min read',
  tags: '',
  url: '',
  excerpt: '',
  highlights: '',
  snippet: '',
  published: true,
}

export default function Admin() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured)
  const [tab, setTab] = useState('posts')
  const [posts, setPosts] = useState([])
  const [messages, setMessages] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_POST)
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthReady(true)
    })
  }, [])

  const isAdmin = Boolean(user && user.email === ADMIN_EMAIL)

  const loadData = async () => {
    const [allPosts, allMessages] = await Promise.all([
      fetchAllPostsAdmin(),
      fetchContactMessages(),
    ])
    setPosts(allPosts)
    setMessages(allMessages)
  }

  useEffect(() => {
    if (!isAdmin) return
    let active = true
    Promise.all([fetchAllPostsAdmin(), fetchContactMessages()])
      .then(([allPosts, allMessages]) => {
        if (!active) return
        setPosts(allPosts)
        setMessages(allMessages)
      })
      .catch((err) => {
        if (active) setFeedback(err.message)
      })
    return () => {
      active = false
    }
  }, [isAdmin])

  if (!isFirebaseConfigured) {
    return (
      <div className="pt-14 sm:pt-20 max-w-2xl space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium">
          Admin CMS
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          Firebase not configured
        </h1>
        <p className="text-base text-muted leading-relaxed">
          Add your Firebase web config keys in <code className="font-mono">.env.local</code>{' '}
          (locally) and as GitHub Actions Repository Variables (for production) using{' '}
          <code className="font-mono">.env.example</code> as a template, then deploy{' '}
          <code className="font-mono">firestore.rules</code>.
        </p>
      </div>
    )
  }

  if (!authReady) {
    return <div className="pt-20 text-sm text-muted">Checking session…</div>
  }

  if (!user) {
    return (
      <div className="pt-14 sm:pt-20 max-w-lg space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
            Admin CMS
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">Sign in</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with your authorized Google account to manage blog posts and view messages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => signInWithPopup(auth, googleProvider)}
          className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          Sign in with Google
        </button>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="pt-14 sm:pt-20 max-w-lg space-y-4">
        <h1 className="font-display text-3xl font-bold text-ink">Access denied</h1>
        <p className="text-sm text-muted">
          Signed in as <strong>{user.email}</strong>, which is not authorized to manage this site.
        </p>
        <button
          type="button"
          onClick={() => signOut(auth)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-surface cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    )
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFeedback('')
    try {
      await savePost(form, editingId)
      setForm(EMPTY_POST)
      setEditingId(null)
      setFeedback('Post saved.')
      await loadData()
    } catch (err) {
      setFeedback(err.message)
    }
  }

  const handleEdit = (post) => {
    setEditingId(post.id)
    setForm({
      slug: post.slug || '',
      title: post.title || '',
      platform: post.platform || 'Blog',
      date: post.date || '',
      readTime: post.readTime || '',
      tags: (post.tags || []).join(', '),
      url: post.url || '',
      excerpt: post.excerpt || '',
      highlights: (post.highlights || []).join('\n'),
      snippet: post.snippet || '',
      published: Boolean(post.published),
    })
  }

  const handleDeletePost = async (id) => {
    await deletePost(id)
    await loadData()
  }

  const handleDeleteMessage = async (id) => {
    await deleteContactMessage(id)
    await loadData()
  }

  return (
    <div className="pt-14 sm:pt-20 space-y-10">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-1">
            Admin CMS
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={() => signOut(auth)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-surface cursor-pointer self-start"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </header>

      <div className="flex gap-2 border-b border-rule pb-4">
        {[
          { id: 'posts', label: `Posts (${posts.length})` },
          { id: 'messages', label: `Messages (${messages.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
              tab === t.id
                ? 'btn-primary'
                : 'border border-rule text-muted hover:text-ink hover:bg-surface'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && <p className="text-sm text-accent font-medium">{feedback}</p>}

      {tab === 'posts' && (
        <div className="space-y-8">
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-rule bg-surface/60 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">
                {editingId ? 'Edit post' : 'New post'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setForm(EMPTY_POST)
                  }}
                  className="text-xs text-muted hover:text-ink cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Slug (e.g. temporal-workflows-guide)"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className="rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
              />
              <input
                required
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
              />
              <input
                placeholder="Platform (e.g. DEV.to)"
                value={form.platform}
                onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))}
                className="rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
              />
              <input
                placeholder="Date (e.g. Dec 2026)"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
              />
              <input
                placeholder="Tags (comma-separated)"
                value={form.tags}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                className="rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
              />
              <input
                placeholder="External URL (optional)"
                value={form.url}
                onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                className="rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
              />
            </div>

            <textarea
              required
              rows={3}
              placeholder="Excerpt / summary"
              value={form.excerpt}
              onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
              className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
            />
            <textarea
              rows={3}
              placeholder="Key takeaways (one per line)"
              value={form.highlights}
              onChange={(e) => setForm((f) => ({ ...f, highlights: e.target.value }))}
              className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
            />
            <textarea
              rows={3}
              placeholder="Code snippet (optional)"
              value={form.snippet}
              onChange={(e) => setForm((f) => ({ ...f, snippet: e.target.value }))}
              className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm font-mono text-ink"
            />

            <div className="flex items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                />
                Published
              </label>

              <button
                type="submit"
                className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Update post' : 'Save post'}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {posts.map((post) => (
              <div
                key={post.id}
                className="rounded-xl border border-rule bg-surface/60 p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink truncate">{post.title}</span>
                    <span className="font-mono text-xs text-subtle">
                      {post.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-subtle mt-0.5">{post.slug}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(post)}
                    className="p-2 rounded-lg border border-rule text-muted hover:text-ink cursor-pointer"
                    aria-label="Edit post"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePost(post.id)}
                    className="p-2 rounded-lg border border-rule text-muted hover:text-red-500 cursor-pointer"
                    aria-label="Delete post"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <p className="text-sm text-muted">No messages yet.</p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-xl border border-rule bg-surface/60 p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="text-sm font-medium text-ink">
                    {msg.name} <span className="font-mono text-xs text-subtle">· {msg.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteMessage(msg.id)}
                    className="p-1.5 rounded-lg border border-rule text-muted hover:text-red-500 cursor-pointer"
                    aria-label="Delete message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-muted whitespace-pre-wrap">{msg.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
