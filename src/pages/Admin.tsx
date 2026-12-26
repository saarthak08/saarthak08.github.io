import { useEffect, useState, type FormEvent } from 'react'
import Markdown from 'react-markdown'
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { BarChart3, LogIn, LogOut, Pencil, Plus, Trash2 } from 'lucide-react'
import { LoadingState, Spinner } from '../components/Loader'
import type {
  AnalyticsSummary,
  ContactMessage,
  NoteFormData,
  Post,
  PostFormData,
  PrivateNote,
} from '../types'
import { ADMIN_EMAIL, auth, googleProvider, isFirebaseConfigured } from '../lib/firebase'
import {
  deleteContactMessage,
  deleteNote,
  deletePost,
  fetchAllPostsAdmin,
  fetchAnalyticsSummary,
  fetchContactMessages,
  fetchNotes,
  saveNote,
  savePost,
} from '../lib/firebaseService'

const EMPTY_POST: PostFormData = {
  slug: '',
  title: '',
  platform: 'Posts',
  date: '',
  readTime: '5 min read',
  tags: '',
  url: '',
  excerpt: '',
  body: '',
  highlights: '',
  snippet: '',
  published: true,
}

const EMPTY_NOTE: NoteFormData = {
  title: '',
  content: '',
}

export default function Admin() {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured)
  const [signingIn, setSigningIn] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [tab, setTab] = useState<'analytics' | 'posts' | 'notes' | 'messages'>('posts')
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [notes, setNotes] = useState<PrivateNote[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [form, setForm] = useState<PostFormData>(EMPTY_POST)
  const [noteForm, setNoteForm] = useState<NoteFormData>(EMPTY_NOTE)
  const [savingPost, setSavingPost] = useState(false)
  const [savingNote, setSavingNote] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [previewBody, setPreviewBody] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthReady(true)
    })
  }, [])

  const isAdmin = Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL)

  const loadData = async () => {
    setLoadingData(true)
    try {
      const [allPosts, allMessages, allNotes, summary] = await Promise.all([
        fetchAllPostsAdmin(),
        fetchContactMessages(),
        fetchNotes(),
        fetchAnalyticsSummary(),
      ])
      setPosts(allPosts)
      setMessages(allMessages)
      setNotes(allNotes)
      setAnalytics(summary)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load dashboard data.')
    } finally {
      setLoadingData(false)
    }
  }

  useEffect(() => {
    if (!isAdmin) return
    let active = true
    Promise.all([
      fetchAllPostsAdmin(),
      fetchContactMessages(),
      fetchNotes(),
      fetchAnalyticsSummary(),
    ])
      .then(([allPosts, allMessages, allNotes, summary]) => {
        if (!active) return
        setPosts(allPosts)
        setMessages(allMessages)
        setNotes(allNotes)
        setAnalytics(summary)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load dashboard data.')
      })
      .finally(() => {
        if (active) setLoadingData(false)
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
    return <LoadingState label="Checking session..." className="pt-20" />
  }

  if (!user) {
    const handleGoogleSignIn = async () => {
      if (!auth || !googleProvider) return
      setError('')
      setSigningIn(true)
      try {
        await signInWithPopup(auth, googleProvider)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Sign-in failed.')
      } finally {
        setSigningIn(false)
      }
    }

    return (
      <div className="pt-14 sm:pt-20 max-w-lg space-y-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
            Admin CMS
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">Sign in</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with your authorized Google account to manage posts, private notes, and
            messages.
          </p>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="button"
          disabled={signingIn}
          onClick={handleGoogleSignIn}
          className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          {signingIn ? <Spinner className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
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
          onClick={() => auth && signOut(auth)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-surface cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    )
  }

  const handleSavePost = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFeedback('')
    setError('')
    setSavingPost(true)
    try {
      await savePost(form, editingId)
      setForm(EMPTY_POST)
      setEditingId(null)
      setFeedback('Post saved.')
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save post.')
    } finally {
      setSavingPost(false)
    }
  }

  const handleEditPost = (post: Post) => {
    setEditingId(post.id || null)
    setForm({
      slug: post.slug || '',
      title: post.title || '',
      platform: post.platform || 'Posts',
      date: post.date || '',
      readTime: post.readTime || '',
      tags: (post.tags || []).join(', '),
      url: post.url || '',
      excerpt: post.excerpt || '',
      body: post.body || '',
      highlights: (post.highlights || []).join('\n'),
      snippet: post.snippet || '',
      published: Boolean(post.published),
    })
  }

  const handleDeletePost = async (id: string) => {
    setError('')
    setDeletingId(id)
    try {
      await deletePost(id)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete post.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleSaveNote = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFeedback('')
    setError('')
    setSavingNote(true)
    try {
      await saveNote(noteForm, editingNoteId)
      setNoteForm(EMPTY_NOTE)
      setEditingNoteId(null)
      setFeedback('Note saved.')
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save note.')
    } finally {
      setSavingNote(false)
    }
  }

  const handleEditNote = (note: PrivateNote) => {
    setEditingNoteId(note.id)
    setNoteForm({
      title: note.title || '',
      content: note.content || '',
    })
  }

  const handleDeleteNote = async (note: PrivateNote) => {
    setError('')
    setDeletingId(note.id)
    try {
      await deleteNote(note)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete note.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleDeleteMessage = async (id: string) => {
    setError('')
    setDeletingId(id)
    try {
      await deleteContactMessage(id)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete message.')
    } finally {
      setDeletingId(null)
    }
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
          onClick={() => auth && signOut(auth)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-surface cursor-pointer self-start"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </header>

      <div className="flex flex-wrap gap-2 border-b border-rule pb-4">
        {[
          { id: 'analytics' as const, label: 'Analytics' },
          { id: 'posts' as const, label: `Posts (${posts.length})` },
          { id: 'notes' as const, label: `Private Notes (${notes.length})` },
          { id: 'messages' as const, label: `Messages (${messages.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
              tab === item.id
                ? 'btn-primary'
                : 'border border-rule text-muted hover:text-ink hover:bg-surface'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loadingData && <LoadingState label="Loading dashboard data..." className="py-1" />}
      {feedback && <p className="text-sm text-accent font-medium">{feedback}</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {tab === 'analytics' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Views', value: analytics?.totalViews ?? 0 },
              { label: 'Total Likes', value: analytics?.totalLikes ?? 0 },
              { label: 'Comments', value: analytics?.totalComments ?? 0 },
              { label: 'Guestbook', value: analytics?.totalGuestbook ?? 0 },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-rule bg-surface/60 p-5 space-y-1"
              >
                <div className="flex items-center justify-between text-xs font-mono text-subtle">
                  <span>{stat.label}</span>
                  <BarChart3 className="w-3.5 h-3.5 text-accent" />
                </div>
                <div className="font-display text-3xl font-bold text-ink">{stat.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-rule bg-surface/60 p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-ink">Top Posts</h2>
              {!analytics || analytics.topPosts.length === 0 ? (
                <p className="text-sm text-muted">No post stats recorded yet.</p>
              ) : (
                <div className="divide-y divide-[var(--rule)]">
                  {analytics.topPosts.map((item) => (
                    <div
                      key={item.slug}
                      className="py-2.5 flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="font-mono text-xs text-ink truncate">{item.slug}</span>
                      <span className="font-mono text-xs text-subtle shrink-0">
                        {item.views} views · {item.likes} likes
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-rule bg-surface/60 p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-ink">Recent Comments</h2>
              {!analytics || analytics.recentComments.length === 0 ? (
                <p className="text-sm text-muted">No comments yet.</p>
              ) : (
                <div className="divide-y divide-[var(--rule)]">
                  {analytics.recentComments.map((c) => (
                    <div key={c.id} className="py-2.5 space-y-0.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-ink">{c.authorName}</span>
                        <span className="font-mono text-[11px] text-subtle truncate">{c.slug}</span>
                      </div>
                      <p className="text-xs text-muted line-clamp-2">{c.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'posts' && (
        <div className="space-y-8">
          <form
            onSubmit={handleSavePost}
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
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Full article body (Markdown, optional)</span>
                <button
                  type="button"
                  onClick={() => setPreviewBody((v) => !v)}
                  className="text-accent hover:underline cursor-pointer"
                >
                  {previewBody ? 'Edit' : 'Preview'}
                </button>
              </div>
              {previewBody ? (
                <div className="rounded-lg border border-rule bg-page p-4 text-sm text-ink space-y-3 min-h-[140px]">
                  <Markdown>{form.body || '*Nothing to preview yet.*'}</Markdown>
                </div>
              ) : (
                <textarea
                  rows={6}
                  placeholder="Write full article in Markdown..."
                  value={form.body}
                  onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                  className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm font-mono text-ink"
                />
              )}
            </div>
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
                disabled={savingPost}
                className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingPost ? <Spinner className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {savingPost ? 'Saving...' : editingId ? 'Update post' : 'Save post'}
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
                    onClick={() => handleEditPost(post)}
                    className="p-2 rounded-lg border border-rule text-muted hover:text-ink cursor-pointer"
                    aria-label="Edit post"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(post.id && deletingId === post.id)}
                    onClick={() => post.id && handleDeletePost(post.id)}
                    className="p-2 rounded-lg border border-rule text-muted hover:text-red-500 cursor-pointer disabled:opacity-60"
                    aria-label="Delete post"
                  >
                    {post.id && deletingId === post.id ? (
                      <Spinner className="w-4 h-4" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'notes' && (
        <div className="space-y-8">
          <form
            onSubmit={handleSaveNote}
            className="rounded-xl border border-rule bg-surface/60 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">
                {editingNoteId ? 'Edit private note' : 'New private note'}
              </h2>
              {editingNoteId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNoteId(null)
                    setNoteForm(EMPTY_NOTE)
                  }}
                  className="text-xs text-muted hover:text-ink cursor-pointer"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <input
              required
              placeholder="Note title"
              value={noteForm.title}
              onChange={(e) => setNoteForm((n) => ({ ...n, title: e.target.value }))}
              className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
            />
            <textarea
              rows={5}
              placeholder="Write private notes, links, or ideas..."
              value={noteForm.content}
              onChange={(e) => setNoteForm((n) => ({ ...n, content: e.target.value }))}
              className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingNote}
                className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {savingNote ? <Spinner className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {savingNote ? 'Saving...' : editingNoteId ? 'Update note' : 'Save note'}
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {notes.length === 0 ? (
              <p className="text-sm text-muted">No private notes yet.</p>
            ) : (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-xl border border-rule bg-surface/60 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-semibold text-ink">{note.title}</h3>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditNote(note)}
                        className="p-1.5 rounded-lg border border-rule text-muted hover:text-ink cursor-pointer"
                        aria-label="Edit note"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === note.id}
                        onClick={() => handleDeleteNote(note)}
                        className="p-1.5 rounded-lg border border-rule text-muted hover:text-red-500 cursor-pointer disabled:opacity-60"
                        aria-label="Delete note"
                      >
                        {deletingId === note.id ? (
                          <Spinner className="w-4 h-4" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  {note.content && (
                    <p className="text-sm text-muted whitespace-pre-wrap leading-relaxed">
                      {note.content}
                    </p>
                  )}
                </div>
              ))
            )}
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
                    disabled={deletingId === msg.id}
                    onClick={() => handleDeleteMessage(msg.id)}
                    className="p-1.5 rounded-lg border border-rule text-muted hover:text-red-500 cursor-pointer disabled:opacity-60"
                    aria-label="Delete message"
                  >
                    {deletingId === msg.id ? (
                      <Spinner className="w-4 h-4" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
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
