import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { Menu, Moon, Search, Sun, User as UserIcon, X } from 'lucide-react'
import { auth, isFirebaseConfigured } from '../lib/firebase'
import type { RouteId, ThemeMode } from '../types'

interface NavbarProps {
  route: RouteId
  theme: ThemeMode
  onToggleTheme: () => void
  onOpenPalette?: () => void
}

const NAV_ITEMS: { id: RouteId; key: string; href: string }[] = [
  { id: 'home', key: 'nav.home', href: '/' },
  { id: 'experience', key: 'nav.experience', href: '/experience' },
  { id: 'projects', key: 'nav.projects', href: '/projects' },
  { id: 'posts', key: 'nav.posts', href: '/posts' },
  { id: 'publications', key: 'nav.publications', href: '/publications' },
  { id: 'guestbook', key: 'nav.guestbook', href: '/guestbook' },
]

export default function Navbar({ route, theme, onToggleTheme, onOpenPalette }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const { t, i18n } = useTranslation()

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, (currentUser) => setUser(currentUser))
  }, [])

  const currentLang = i18n.language?.startsWith('hi') ? 'hi' : 'en'

  const toggleLanguage = () => {
    const next = currentLang === 'en' ? 'hi' : 'en'
    i18n.changeLanguage(next)
    try {
      localStorage.setItem('lang', next)
    } catch {
      // ignore storage errors
    }
  }

  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : null

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-page/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-3">
        <a
          href="/"
          aria-label="Saarthak Gupta — Home"
          className="inline-flex items-center gap-2 font-mono text-sm sm:text-[15px] font-semibold tracking-tight text-ink hover:text-accent transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
          <span>
            <span className="text-subtle font-normal">~/</span>saarthak08
          </span>
        </a>

        <div className="flex items-center gap-6 h-full">
          <nav className="hidden md:flex items-center gap-6 h-full" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = route === item.id
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`relative h-full inline-flex items-center text-sm transition-colors ${
                    active ? 'text-accent font-semibold' : 'text-muted hover:text-ink'
                  }`}
                >
                  {t(item.key)}
                  {active && (
                    <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-accent" />
                  )}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            {onOpenPalette && (
              <button
                type="button"
                onClick={onOpenPalette}
                aria-label="Open command palette"
                title="Command palette (⌘K / Ctrl+K)"
                className="inline-flex h-8 px-2.5 items-center gap-1.5 rounded-lg border border-rule text-xs text-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden lg:inline font-mono text-[11px]">⌘K</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={t('nav.switchLanguage')}
              className="inline-flex h-8 px-2.5 items-center justify-center rounded-lg border border-rule text-xs font-mono text-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
            >
              {currentLang === 'en' ? 'हि' : 'EN'}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t('nav.switchToLight') : t('nav.switchToDark')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rule text-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href="/account"
              aria-label={user ? t('nav.account') : t('nav.signIn')}
              title={user?.email || t('nav.signIn')}
              className={`hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors text-xs font-semibold ${
                route === 'account'
                  ? 'text-accent border-[var(--accent)] bg-surface'
                  : 'border-rule text-muted hover:text-ink hover:bg-surface'
              }`}
            >
              {userInitial || <UserIcon className="w-4 h-4" />}
            </a>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={t('nav.toggleMenu')}
              aria-expanded={open}
              className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rule text-muted hover:text-ink cursor-pointer"
            >
              {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-rule bg-page px-4 py-3 divide-y divide-[var(--rule)]">
          <div className="space-y-1 pb-2">
            {NAV_ITEMS.map((item) => {
              const active = route === item.id
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`block py-2.5 px-2 rounded-lg text-sm ${
                    active ? 'text-accent font-semibold bg-surface' : 'text-muted hover:text-ink'
                  }`}
                >
                  {t(item.key)}
                </a>
              )
            })}
          </div>
          <div className="pt-2">
            <a
              href="/account"
              onClick={() => setOpen(false)}
              className="block py-2.5 px-2 rounded-lg text-sm text-muted hover:text-ink"
            >
              {user ? `${t('nav.account')} (${user.email})` : t('nav.signIn')}
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
