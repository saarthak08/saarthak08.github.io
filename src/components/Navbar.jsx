import { useState } from 'react'
import { Bookmark, Download, Menu, Moon, Sun, X } from 'lucide-react'
import { profile } from '../data/profile'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#/' },
  { id: 'experience', label: 'Experience', href: '#/experience' },
  { id: 'projects', label: 'Projects', href: '#/projects' },
  { id: 'blog', label: 'Blog', href: '#/blog' },
  { id: 'publications', label: 'Research', href: '#/publications' },
]

export default function Navbar({ route, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-page/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-4">
        <a
          href="#/"
          className="font-display text-lg font-bold tracking-tight text-ink hover:text-accent transition-colors"
        >
          Saarthak Gupta
        </a>

        <div className="flex items-center gap-6">
          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = route === item.id
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`relative text-sm transition-colors py-1 ${
                    active ? 'text-accent font-semibold' : 'text-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-accent" />
                  )}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={profile.resumeUrl}
              download="Saarthak_Gupta_Resume.pdf"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-rule text-ink hover:bg-surface transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Resume
            </a>

            <a
              href="#/account"
              aria-label="Bookmarks and account"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rule transition-colors ${
                route === 'account'
                  ? 'text-accent border-[var(--accent)]'
                  : 'text-muted hover:text-ink hover:bg-surface'
              }`}
            >
              <Bookmark className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rule text-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rule text-muted hover:text-ink cursor-pointer"
            >
              {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-rule bg-page px-6 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const active = route === item.id
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block py-2 text-sm ${
                  active ? 'text-accent font-semibold' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            )
          })}
          <a
            href={profile.resumeUrl}
            download="Saarthak_Gupta_Resume.pdf"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-accent"
          >
            <Download className="w-4 h-4" />
            Download Resume (PDF)
          </a>
        </div>
      )}
    </header>
  )
}
