import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { MessageSquareHeart, Send, Trash2 } from 'lucide-react'
import { LoadingState, Spinner } from '../components/Loader'
import { ADMIN_EMAIL, auth, isFirebaseConfigured, trackEvent } from '../lib/firebase'
import {
  addGuestbookEntry,
  deleteGuestbookEntry,
  fetchGuestbookEntries,
} from '../lib/firebaseService'
import type { GuestbookEntry } from '../types'

export default function Guestbook() {
  const { t } = useTranslation()
  const [user, setUser] = useState<User | null>(null)
  const [entries, setEntries] = useState<GuestbookEntry[]>([])
  const [loading, setLoading] = useState(isFirebaseConfigured)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, (u) => setUser(u))
  }, [])

  useEffect(() => {
    if (!isFirebaseConfigured) return
    let active = true
    fetchGuestbookEntries()
      .then((data) => {
        if (active) setEntries(data)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load guestbook.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = message.trim()
    if (!user || !trimmed) return
    setError('')
    setSubmitting(true)
    try {
      await addGuestbookEntry({
        uid: user.uid,
        authorName: user.displayName || user.email?.split('@')[0] || 'Visitor',
        message: trimmed,
      })
      setMessage('')
      const updated = await fetchGuestbookEntries()
      setEntries(updated)
      trackEvent('sign_guestbook')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign guestbook.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    setError('')
    setDeletingId(id)
    try {
      await deleteGuestbookEntry(id)
      const updated = await fetchGuestbookEntries()
      setEntries(updated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete entry.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="pt-14 sm:pt-20 space-y-10 max-w-3xl">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
          {t('guestbook.eyebrow')}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">
          {t('guestbook.title')}
        </h1>
        <p className="mt-3 text-base text-muted">{t('guestbook.subtitle')}</p>
      </header>

      {!isFirebaseConfigured ? (
        <p className="text-sm text-muted">{t('guestbook.notConfigured')}</p>
      ) : (
        <>
          <section className="rounded-xl border border-rule bg-surface/60 p-5 sm:p-6 space-y-3">
            {user && user.emailVerified ? (
              <form onSubmit={handleSubmit} className="space-y-3">
                <textarea
                  required
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t('guestbook.placeholder')}
                  className="w-full rounded-lg border border-rule bg-page px-3.5 py-2.5 text-sm text-ink placeholder:text-subtle focus:outline-none focus:border-[var(--accent)] resize-y"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-subtle">
                    Posting as {user.displayName || user.email?.split('@')[0]}
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? <Spinner className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                    {t('guestbook.submit')}
                  </button>
                </div>
              </form>
            ) : user ? (
              <p className="text-sm text-muted">
                {t('guestbook.verifyPrompt')}{' '}
                <a href="/account" className="link-underline text-accent font-medium">
                  {t('nav.account')}
                </a>
              </p>
            ) : (
              <p className="text-sm text-muted">
                {t('guestbook.signInPrompt')}{' '}
                <a href="/account" className="link-underline text-accent font-medium">
                  {t('posts.goToAccount')}
                </a>
              </p>
            )}
            {error && <p className="text-sm text-red-500">{error}</p>}
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-ink">
              <MessageSquareHeart className="w-4 h-4 text-accent" />
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
            </div>

            {loading ? (
              <LoadingState label="Loading guestbook..." />
            ) : entries.length === 0 ? (
              <p className="text-sm text-muted border border-dashed border-rule rounded-xl p-6">
                {t('guestbook.empty')}
              </p>
            ) : (
              <div className="space-y-3">
                {entries.map((entry) => {
                  const canDelete = user && (user.uid === entry.uid || user.email === ADMIN_EMAIL)
                  return (
                    <article
                      key={entry.id}
                      className="rounded-xl border border-rule bg-surface/60 p-5 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <p className="text-sm font-semibold text-ink">{entry.authorName}</p>
                        <p className="text-sm text-muted whitespace-pre-wrap leading-relaxed">
                          {entry.message}
                        </p>
                      </div>
                      {canDelete && (
                        <button
                          type="button"
                          disabled={deletingId === entry.id}
                          onClick={() => handleDelete(entry.id)}
                          aria-label={t('guestbook.delete')}
                          className="p-1.5 rounded-lg border border-rule text-muted hover:text-red-500 cursor-pointer shrink-0 disabled:opacity-60"
                        >
                          {deletingId === entry.id ? (
                            <Spinner className="w-4 h-4" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
