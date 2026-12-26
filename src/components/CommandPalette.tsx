import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BookOpen,
  Briefcase,
  Check,
  Code2,
  Copy,
  FileText,
  Globe,
  Home,
  Moon,
  Search,
  Shield,
  Sun,
  User,
  X,
} from 'lucide-react'
import { posts as staticPosts } from '../data/posts'
import { profile } from '../data/profile'
import { navigateTo } from '../lib/router'
import type { ThemeMode } from '../types'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  theme: ThemeMode
  onToggleTheme: () => void
}

interface PaletteItem {
  id: string
  group: string
  label: string
  subtitle?: string
  keywords: string
  icon: typeof Home
  action: () => void
}

export default function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
}: CommandPaletteProps) {
  const { t, i18n } = useTranslation()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const items = useMemo<PaletteItem[]>(() => {
    const navigate = (path: string) => {
      navigateTo(path)
      onClose()
    }
    const pages: PaletteItem[] = [
      {
        id: 'nav-home',
        group: 'Pages',
        label: t('nav.home'),
        keywords: 'home landing overview',
        icon: Home,
        action: () => navigate('/'),
      },
      {
        id: 'nav-experience',
        group: 'Pages',
        label: t('nav.experience'),
        keywords: 'experience career work addepar hatio',
        icon: Briefcase,
        action: () => navigate('/experience'),
      },
      {
        id: 'nav-projects',
        group: 'Pages',
        label: t('nav.projects'),
        keywords: 'projects apps code open source',
        icon: Code2,
        action: () => navigate('/projects'),
      },
      {
        id: 'nav-posts',
        group: 'Pages',
        label: t('nav.posts'),
        keywords: 'posts articles writing notes',
        icon: FileText,
        action: () => navigate('/posts'),
      },
      {
        id: 'nav-publications',
        group: 'Pages',
        label: t('nav.publications'),
        keywords: 'research paper publications awards',
        icon: BookOpen,
        action: () => navigate('/publications'),
      },
      {
        id: 'nav-guestbook',
        group: 'Pages',
        label: t('nav.guestbook'),
        keywords: 'guestbook endorsements shoutout notes community',
        icon: FileText,
        action: () => navigate('/guestbook'),
      },
      {
        id: 'nav-account',
        group: 'Pages',
        label: t('nav.account'),
        keywords: 'account sign in login bookmarks profile',
        icon: User,
        action: () => navigate('/account'),
      },
      {
        id: 'nav-admin',
        group: 'Pages',
        label: 'Admin CMS',
        keywords: 'admin dashboard cms manage',
        icon: Shield,
        action: () => navigate('/admin'),
      },
    ]

    const actions: PaletteItem[] = [
      {
        id: 'action-theme',
        group: 'Actions',
        label: theme === 'dark' ? t('nav.switchToLight') : t('nav.switchToDark'),
        keywords: 'theme dark light mode appearance',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          onToggleTheme()
          onClose()
        },
      },
      {
        id: 'action-lang',
        group: 'Actions',
        label: i18n.language?.startsWith('hi') ? 'Switch to English' : 'हिंदी में बदलें (Hindi)',
        keywords: 'language hindi english i18n',
        icon: Globe,
        action: () => {
          const next = i18n.language?.startsWith('hi') ? 'en' : 'hi'
          i18n.changeLanguage(next)
          try {
            localStorage.setItem('lang', next)
          } catch {
            // ignore storage errors
          }
          onClose()
        },
      },
      {
        id: 'action-copy-email',
        group: 'Actions',
        label: copiedEmail ? t('contact.copied') : `Copy email (${profile.email})`,
        keywords: 'email contact copy mail',
        icon: copiedEmail ? Check : Copy,
        action: () => {
          navigator.clipboard?.writeText(profile.email).catch(() => {})
          setCopiedEmail(true)
          window.setTimeout(() => {
            setCopiedEmail(false)
            onClose()
          }, 500)
        },
      },
    ]

    const projectItems: PaletteItem[] = profile.projects.map((p) => ({
      id: `proj-${p.name}`,
      group: 'Projects',
      label: p.title,
      subtitle: p.category,
      keywords: `${p.title} ${p.category} ${p.tech.join(' ')}`,
      icon: Code2,
      action: () => {
        window.open(p.demo || p.playStore || p.github, '_blank', 'noopener,noreferrer')
        onClose()
      },
    }))

    const postItems: PaletteItem[] = staticPosts.map((post) => ({
      id: `post-${post.slug}`,
      group: 'Posts',
      label: post.title,
      subtitle: post.date,
      keywords: `${post.title} ${post.tags.join(' ')} ${post.platform}`,
      icon: FileText,
      action: () => navigate(`/posts/${post.slug}`),
    }))

    return [...pages, ...actions, ...postItems, ...projectItems]
  }, [theme, i18n, copiedEmail, t, onClose, onToggleTheme])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    )
  }, [items, query])

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 10)
    return () => window.clearTimeout(timer)
  }, [open])

  const safeIndex = activeIndex >= filtered.length ? 0 : activeIndex

  if (!open) return null

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
      )
    } else if (e.key === 'Enter' && filtered[safeIndex]) {
      e.preventDefault()
      filtered[safeIndex].action()
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 backdrop-blur-sm px-4 pt-20 sm:pt-28"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-rule bg-page shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-rule">
          <Search className="w-4 h-4 text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            placeholder="Jump to page, post, project, or action..."
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-subtle focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded-md text-muted hover:text-ink cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-muted">No matching commands.</li>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon
              const isSelected = idx === safeIndex
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.action}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                      isSelected ? 'bg-surface text-accent' : 'text-ink hover:bg-surface/60'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0 text-muted" />
                      <span className="truncate font-medium">{item.label}</span>
                      {item.subtitle && (
                        <span className="text-xs font-mono text-subtle hidden sm:inline">
                          {item.subtitle}
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-subtle shrink-0">
                      {item.group}
                    </span>
                  </button>
                </li>
              )
            })
          )}
        </ul>

        <div className="px-4 py-2 border-t border-rule flex items-center justify-between text-[11px] font-mono text-subtle">
          <span>↑↓ navigate · ↵ select · esc close</span>
          <span>⌘K</span>
        </div>
      </div>
    </div>
  )
}
