import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import {
  BadgeCheck,
  Bookmark,
  LogIn,
  LogOut,
  MailCheck,
  Pencil,
  RefreshCw,
  Shield,
  Trash2,
} from 'lucide-react'
import { LoadingState, Spinner } from '../components/Loader'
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

function readLocalBookmarks(): string[] {
  try {
    return JSON.parse(localStorage.getItem('bookmarks') || '[]') as string[]
  } catch {
    return []
  }
}

export default function Account() {
  const { t } = useTranslation()
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured)
  const [authBusy, setAuthBusy] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)
  const [syncingBookmarks, setSyncingBookmarks] = useState(false)
  const [savingName, setSavingName] = useState(false)
  const [resending, setResending] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [editingName, setEditingName] = useState(false)
  const [newName, setNewName] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [bookmarks, setBookmarks] = useState<string[]>(readLocalBookmarks)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)
      setAuthReady(true)
      if (currentUser) {
        setNewName(currentUser.displayName || '')
        setSyncingBookmarks(true)
        try {
          const remote = await fetchUserBookmarks(currentUser.uid)
          const merged = Array.from(new Set([...readLocalBookmarks(), ...remote]))
          setBookmarks(merged)
          localStorage.setItem('bookmarks', JSON.stringify(merged))
          await saveUserBookmarks(currentUser.uid, merged)
        } catch {
          // keep local bookmarks
        } finally {
          setSyncingBookmarks(false)
        }
      }
    })
  }, [])

  const isAdmin = Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL)

  const handleAuth = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!auth) return
    setError('')
    setFeedback('')
    setAuthBusy(true)
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, email, password)
        if (displayName.trim()) {
          await updateProfile(cred.user, { displayName: displayName.trim() })
        }
        await sendEmailVerification(cred.user)
        setFeedback('Account created! Please check your inbox to verify your email.')
        trackEvent('sign_up', { method: 'email' })
      } else {
        await signInWithEmailAndPassword(auth, email, password)
        trackEvent('login', { method: 'email' })
      }
      setDisplayName('')
      setEmail('')
      setPassword('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.')
    } finally {
      setAuthBusy(false)
    }
  }

  const handleGoogle = async () => {
    if (!auth || !googleProvider) return
    setError('')
    setFeedback('')
    setGoogleBusy(true)
    try {
      await signInWithPopup(auth, googleProvider)
      trackEvent('login', { method: 'google' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.')
    } finally {
      setGoogleBusy(false)
    }
  }

  const handleSignOut = async () => {
    if (!auth) return
    setSigningOut(true)
    try {
      await signOut(auth)
    } finally {
      setSigningOut(false)
    }
  }

  const handleUpdateName = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!user || !newName.trim()) return
    setError('')
    setFeedback('')
    setSavingName(true)
    try {
      await updateProfile(user, { displayName: newName.trim() })
      setUser({ ...user, displayName: newName.trim() } as User)
      setEditingName(false)
      setFeedback('Display name updated.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update display name.')
    } finally {
      setSavingName(false)
    }
  }

  const handleResendVerification = async () => {
    if (!auth?.currentUser) return
    setError('')
    setFeedback('')
    setResending(true)
    try {
      await sendEmailVerification(auth.currentUser)
      setFeedback('Verification email sent. Check your inbox.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send verification email.')
    } finally {
      setResending(false)
    }
  }

  const handleRefreshUser = async () => {
    if (!auth?.currentUser) return
    setRefreshing(true)
    try {
      await auth.currentUser.reload()
      setUser({ ...auth.currentUser } as User)
    } finally {
      setRefreshing(false)
    }
  }

  const removeBookmark = async (slug: string) => {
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

  const resolveLabel = (slug: string) => {
    const post = staticPosts.find((p) => p.slug === slug)
    if (post) return { title: post.title, type: t('nav.posts'), href: `#/posts/${post.slug}` }
    const proj = profile.projects.find((p) => p.name === slug)
    if (proj) return { title: proj.title, type: t('nav.projects'), href: proj.demo || proj.github }
    return { title: slug, type: t('account.savedItems'), href: '#/posts' }
  }

  return (
    <div className="pt-10 sm:pt-20 space-y-10 sm:space-y-12 max-w-2xl">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
          {t('account.eyebrow')}
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-ink">
          {t('account.title')}
        </h1>
        <p className="mt-2 sm:mt-3 text-sm sm:text-base text-muted">{t('account.subtitle')}</p>
      </header>

      {/* Profile / Auth panel */}
      <section className="space-y-4">
        {feedback && <p className="text-sm text-accent font-medium">{feedback}</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}

        {!isFirebaseConfigured ? (
          <p className="text-sm text-muted">{t('account.notConfigured')}</p>
        ) : !authReady ? (
          <LoadingState label="Checking session..." />
        ) : user ? (
          <div className="rounded-xl border border-rule bg-surface/60 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Profile'}
                    className="h-12 w-12 rounded-full border border-rule object-cover shrink-0"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full border border-rule bg-page flex items-center justify-center font-display font-bold text-lg text-accent shrink-0">
                    {(user.displayName || user.email || '?').charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="text-sm space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink truncate">
                      {user.displayName || user.email?.split('@')[0] || t('account.signedIn')}
                    </p>
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-rule text-accent bg-page">
                      {isAdmin ? 'Admin' : 'Member'}
                    </span>
                    {user.emailVerified ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-emerald-500">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-amber-500">
                        Unverified
                      </span>
                    )}
                  </div>
                  <p className="text-muted font-mono text-xs truncate">{user.email}</p>
                </div>
              </div>

              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-page cursor-pointer w-full sm:w-auto shrink-0 disabled:opacity-60"
              >
                {signingOut ? <Spinner className="w-4 h-4" /> : <LogOut className="w-4 h-4" />}
                {t('account.signOut')}
              </button>
            </div>

            {/* Edit display name */}
            <div className="pt-4 border-t border-rule space-y-3">
              {editingName ? (
                <form onSubmit={handleUpdateName} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Display name"
                    className="flex-1 rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={savingName}
                      className="btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer flex-1 sm:flex-none disabled:opacity-60"
                    >
                      {savingName && <Spinner className="w-3.5 h-3.5" />}
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingName(false)}
                      className="px-4 py-2 rounded-lg text-sm border border-rule text-muted hover:text-ink cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setNewName(user.displayName || '')
                      setEditingName(true)
                    }}
                    className="inline-flex items-center gap-1.5 text-muted hover:text-ink cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit display name
                  </button>

                  {!user.emailVerified && (
                    <>
                      <button
                        type="button"
                        disabled={resending}
                        onClick={handleResendVerification}
                        className="inline-flex items-center gap-1.5 text-accent hover:underline cursor-pointer disabled:opacity-60"
                      >
                        {resending ? (
                          <Spinner className="w-3.5 h-3.5" />
                        ) : (
                          <MailCheck className="w-3.5 h-3.5" />
                        )}
                        Resend verification email
                      </button>
                      <button
                        type="button"
                        disabled={refreshing}
                        onClick={handleRefreshUser}
                        className="inline-flex items-center gap-1.5 text-muted hover:text-ink cursor-pointer disabled:opacity-60"
                      >
                        {refreshing ? (
                          <Spinner className="w-3.5 h-3.5" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5" />
                        )}
                        Refresh status
                      </button>
                    </>
                  )}

                  {isAdmin && (
                    <a
                      href="#/admin"
                      className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      {t('account.adminDashboard')}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-rule bg-surface/60 p-5 sm:p-6 space-y-4">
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
              {mode === 'signup' && (
                <input
                  type="text"
                  maxLength={80}
                  placeholder="Display name (optional)"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-lg border border-rule bg-page px-3.5 py-2.5 text-sm text-ink"
                />
              )}
              <input
                type="email"
                required
                placeholder={t('account.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-rule bg-page px-3.5 py-2.5 text-sm text-ink"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder={t('account.passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-rule bg-page px-3.5 py-2.5 text-sm text-ink"
              />
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="submit"
                  disabled={authBusy || googleBusy}
                  className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {authBusy ? <Spinner className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                  {mode === 'signup' ? t('account.createAccount') : t('account.login')}
                </button>
                <button
                  type="button"
                  disabled={authBusy || googleBusy}
                  onClick={handleGoogle}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-page cursor-pointer disabled:opacity-60"
                >
                  {googleBusy && <Spinner className="w-4 h-4" />}
                  {t('account.continueGoogle')}
                </button>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* Bookmarks list */}
      <section className="border-t border-rule pt-8 sm:pt-10 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-accent" />
            <h2 className="font-display text-xl font-bold text-ink">
              {t('account.savedItems')} ({bookmarks.length})
            </h2>
          </div>
          {syncingBookmarks && <LoadingState label="Syncing..." className="py-0 text-xs" />}
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-sm text-muted border border-dashed border-rule rounded-xl p-5 sm:p-6">
            {t('account.noBookmarks')}{' '}
            <a href="#/posts" className="link-underline text-accent">
              {t('nav.posts')}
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
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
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
