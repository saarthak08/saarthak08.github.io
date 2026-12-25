import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { Bookmark, LogIn, LogOut, Shield, Trash2 } from 'lucide-react'
import {
  ADMIN_EMAIL,
  auth,
  googleProvider,
  isFirebaseConfigured,
  trackEvent,
} from '../lib/firebase'
import { fetchUserBookmarks, saveUserBookmarks } from '../lib/firebaseService'
import { posts as staticPosts } from '../data/posts'
import { profile } from '../data/profile'

function readLocalBookmarks() {
  try {
    return JSON.parse(localStorage.getItem('bookmarks') || '[]')
  } catch {
    return []
  }
}

export default function Account() {
  const { t } = useTranslation()
  const [user, setUser] = useState(null)
  const [mode, setMode] = useState('login') // login | signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [bookmarks, setBookmarks] = useState(readLocalBookmarks)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)
      if (currentUser) {
        try {
          const remote = await fetchUserBookmarks(currentUser.uid)
          const merged = Array.from(new Set([...readLocalBookmarks(), ...remote]))
          setBookmarks(merged)
          localStorage.setItem('bookmarks', JSON.stringify(merged))
          await saveUserBookmarks(currentUser.uid, merged)
        } catch {
          // keep local bookmarks
        }
      }
    })
  }, [])

  const isAdmin = Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL)

  const handleAuth = async (e) => {
    e.preventDefault()
    setError('')
    try {
      if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password)
        trackEvent('sign_up', { method: 'email' })
      } else {
        await signInWithEmailAndPassword(auth, email, password)
        trackEvent('login', { method: 'email' })
      }
      setEmail('')
      setPassword('')
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    }
  }

  const handleGoogle = async () => {
    setError('')
    try {
      await signInWithPopup(auth, googleProvider)
      trackEvent('login', { method: 'google' })
    } catch (err) {
      setError(err.message || 'Google sign-in failed.')
    }
  }

  const removeBookmark = async (slug) => {
    const next = bookmarks.filter((id) => id !== slug)
    setBookmarks(next)
    try {
      localStorage.setItem('bookmarks', JSON.stringify(next))
      if (user) {
        await saveUserBookmarks(user.uid, next)
      }
    } catch {
      // ignore storage errors
    }
  }

  const resolveLabel = (slug) => {
    const post = staticPosts.find((p) => p.slug === slug)
    if (post) return { title: post.title, type: t('nav.blog'), href: post.url || '#/blog' }
    const proj = profile.projects.find((p) => p.name === slug)
    if (proj) return { title: proj.title, type: t('nav.projects'), href: proj.demo || proj.github }
    return { title: slug, type: t('account.savedItems'), href: '#/blog' }
  }

  return (
    <div className="pt-14 sm:pt-20 space-y-12 max-w-2xl">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
          {t('account.eyebrow')}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">
          {t('account.title')}
        </h1>
        <p className="mt-3 text-base text-muted">{t('account.subtitle')}</p>
      </header>

      {/* Auth panel */}
      <section className="space-y-5">
        {!isFirebaseConfigured ? (
          <p className="text-sm text-muted">{t('account.notConfigured')}</p>
        ) : user ? (
          <div className="rounded-xl border border-rule bg-surface/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-11 w-11 rounded-full border border-rule bg-page flex items-center justify-center font-display font-bold text-base text-accent shrink-0">
                {(user.displayName || user.email || '?').charAt(0).toUpperCase()}
              </div>
              <div className="text-sm space-y-0.5">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-ink">
                    {user.displayName || t('account.signedIn')}
                  </p>
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-rule text-accent bg-page">
                    {isAdmin ? 'Admin' : 'Member'}
                  </span>
                </div>
                <p className="text-muted font-mono text-xs">{user.email}</p>
                {isAdmin && (
                  <a
                    href="#/admin"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline pt-1"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    {t('account.adminDashboard')}
                  </a>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-page cursor-pointer self-start sm:self-center"
            >
              <LogOut className="w-4 h-4" />
              {t('account.signOut')}
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-rule bg-surface/60 p-6 space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
                  mode === 'login' ? 'btn-primary' : 'border border-rule text-muted hover:text-ink'
                }`}
              >
                {t('account.login')}
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium cursor-pointer ${
                  mode === 'signup' ? 'btn-primary' : 'border border-rule text-muted hover:text-ink'
                }`}
              >
                {t('account.signup')}
              </button>
            </div>

            <form onSubmit={handleAuth} className="space-y-3">
              <input
                type="email"
                required
                placeholder={t('account.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder={t('account.passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
              />
              {error && <p className="text-xs text-red-500">{error}</p>}
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  className="btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  {mode === 'signup' ? t('account.createAccount') : t('account.login')}
                </button>
                <button
                  type="button"
                  onClick={handleGoogle}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-page cursor-pointer"
                >
                  {t('account.continueGoogle')}
                </button>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* Bookmarks list */}
      <section className="border-t border-rule pt-10 space-y-4">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-accent" />
          <h2 className="font-display text-xl font-bold text-ink">
            {t('account.savedItems')} ({bookmarks.length})
          </h2>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-sm text-muted border border-dashed border-rule rounded-xl p-6">
            {t('account.noBookmarks')}{' '}
            <a href="#/blog" className="link-underline text-accent">
              {t('nav.blog')}
            </a>{' '}
            {t('account.noBookmarksSuffix')}
          </p>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((slug) => {
              const item = resolveLabel(slug)
              return (
                <div
                  key={slug}
                  className="rounded-xl border border-rule bg-surface/60 p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] uppercase text-accent">{item.type}</span>
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                      className="block font-medium text-ink hover:text-accent truncate"
                    >
                      {item.title}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeBookmark(slug)}
                    aria-label={`Remove ${item.title}`}
                    className="p-2 rounded-lg border border-rule text-muted hover:text-red-500 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
