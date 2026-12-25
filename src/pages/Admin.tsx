import { useEffect, useState, type FormEvent } from 'react'
import Markdown from 'react-markdown'
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { LogIn, LogOut, Pencil, Plus, Trash2 } from 'lucide-react'
import type { ContactMessage, NoteFormData, Post, PostFormData, PrivateNote } from '../types'
import { ADMIN_EMAIL, auth, googleProvider, isFirebaseConfigured } from '../lib/firebase'
import {
  deleteContactMessage,
  deleteNote,
  deletePost,
  fetchAllPostsAdmin,
  fetchContactMessages,
  fetchNotes,
  fetchResumeUrl,
  saveNote,
  savePost,
  saveResumeUrl,
} from '../lib/firebaseService'
import { profile } from '../data/profile'

const EMPTY_POST: PostFormData = {
  slug: '',
  title: '',
  platform: 'Blog',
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
  const [tab, setTab] = useState<'posts' | 'notes' | 'messages' | 'resume'>('posts')
  const [posts, setPosts] = useState<Post[]>([])
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [notes, setNotes] = useState<PrivateNote[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [form, setForm] = useState<PostFormData>(EMPTY_POST)
  const [noteForm, setNoteForm] = useState<NoteFormData>(EMPTY_NOTE)
  const [savingNote, setSavingNote] = useState(false)
  const [resumeUrl, setResumeUrl] = useState(profile.resumeUrl)
  const [savingResume, setSavingResume] = useState(false)
  const [previewBody, setPreviewBody] = useState(false)
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthReady(true)
    })
  }, [])

  const isAdmin = Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL)

  const loadData = async () => {
    const [allPosts, allMessages, allNotes] = await Promise.all([
      fetchAllPostsAdmin(),
      fetchContactMessages(),
      fetchNotes(),
    ])
    setPosts(allPosts)
    setMessages(allMessages)
    setNotes(allNotes)
  }

  useEffect(() => {
    if (!isAdmin) return
    let active = true
    Promise.all([
      fetchAllPostsAdmin(),
      fetchContactMessages(),
      fetchNotes(),
      fetchResumeUrl ? fetchResumeUrl(profile.resumeUrl) : Promise.resolve(profile.resumeUrl),
    ])
      .then(([allPosts, allMessages, allNotes, currentResume]) => {
        if (!active) return
        setPosts(allPosts)
        setMessages(allMessages)
        setNotes(allNotes)
        setResumeUrl(currentResume)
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
          <code className="font-mono">firestore.rules</code> and{' '}
          <code className="font-mono">storage.rules</code>.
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
            Sign in with your authorized Google account to manage blog posts, private notes, and
            messages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => auth && googleProvider && signInWithPopup(auth, googleProvider)}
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
    try {
      await savePost(form, editingId)
      setForm(EMPTY_POST)
      setEditingId(null)
      setFeedback('Post saved.')
      await loadData()
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not save post.')
    }
  }

  const handleEditPost = (post: Post) => {
    setEditingId(post.id || null)
    setForm({
      slug: post.slug || '',
      title: post.title || '',
      platform: post.platform || 'Blog',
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

  const handleSaveNote = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFeedback('')
    setSavingNote(true)
    try {
      await saveNote(noteForm, editingNoteId)
      setNoteForm(EMPTY_NOTE)
      setEditingNoteId(null)
      setFeedback('Note saved.')
      await loadData()
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Could not save note.')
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
          { id: 'posts' as const, label: `Posts (${posts.length})` },
          { id: 'notes' as const, label: `Private Notes (${notes.length})` },
          { id: 'messages' as const, label: `Messages (${messages.length})` },
          { id: 'resume' as const, label: 'Resume' },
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
                    onClick={() => handleEditPost(post)}
                    className="p-2 rounded-lg border border-rule text-muted hover:text-ink cursor-pointer"
                    aria-label="Edit post"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => post.id && deletePost(post.id).then(loadData)}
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
                <Plus className="w-4 h-4" />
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
                        onClick={() => deleteNote(note).then(loadData)}
                        className="p-1.5 rounded-lg border border-rule text-muted hover:text-red-500 cursor-pointer"
                        aria-label="Delete note"
                      >
                        <Trash2 className="w-4 h-4" />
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
                    onClick={() => deleteContactMessage(msg.id).then(loadData)}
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

      {tab === 'resume' && (
        <div className="rounded-xl border border-rule bg-surface/60 p-6 space-y-5 max-w-2xl">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Resume PDF URL</h2>
            <p className="text-sm text-muted mt-1">
              Set a hosted PDF URL (Google Drive, GitHub Release, or{' '}
              <code className="font-mono">/Saarthak_Gupta_Resume.pdf</code>) to update the Download
              Resume button site-wide.
            </p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault()
              setSavingResume(true)
              setFeedback('')
              try {
                await saveResumeUrl(resumeUrl)
                setFeedback('Resume URL updated.')
              } catch (err) {
                setFeedback(err instanceof Error ? err.message : 'Could not update resume URL.')
              } finally {
                setSavingResume(false)
              }
            }}
            className="space-y-3"
          >
            <input
              type="text"
              required
              value={resumeUrl}
              onChange={(e) => setResumeUrl(e.target.value)}
              placeholder="/Saarthak_Gupta_Resume.pdf or https://..."
              className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink font-mono"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={savingResume}
                className="btn-primary px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {savingResume ? 'Saving...' : 'Save URL'}
              </button>
              <a
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-accent link-underline"
              >
                Open current ↗
              </a>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
