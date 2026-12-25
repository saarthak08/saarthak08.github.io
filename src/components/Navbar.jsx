import { useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', href: '#/' },
  { id: 'experience', label: 'Experience', href: '#/experience' },
  { id: 'projects', label: 'Projects', href: '#/projects' },
  { id: 'blog', label: 'Writing', href: '#/blog' },
  { id: 'publications', label: 'Research', href: '#/publications' },
]

export default function Navbar({ route, theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-page/90 backdrop-blur-sm">
      <div className="max-w-3xl mx-auto px-5 sm:px-6 h-15 flex items-center justify-between gap-4">
        <a
          href="#/"
          className="font-serif-display text-2xl leading-none text-ink hover:text-accent transition-colors"
        >
          Saarthak <span className="italic">Gupta</span>
        </a>

        <div className="flex items-center gap-5">
          <nav className="hidden sm:flex items-center gap-5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = route === item.id
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`relative text-[13px] transition-colors py-1 ${
                    active ? 'text-ink font-medium' : 'text-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute left-0 right-0 -bottom-[17px] h-[1.5px]"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                  )}
                </a>
              )
            })}
          </nav>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:text-ink transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="sm:hidden inline-flex h-8 w-8 items-center justify-center text-muted hover:text-ink cursor-pointer"
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="sm:hidden border-t border-rule bg-page px-5 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const active = route === item.id
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block py-1.5 text-sm ${
                  active ? 'text-accent font-medium' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            )
          })}
        </div>
      )}
    </header>
  )
}
