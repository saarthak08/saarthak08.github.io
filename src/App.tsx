import { Suspense, lazy, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ErrorBoundary from './components/ErrorBoundary'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { LoadingState } from './components/Loader'
import Home from './pages/Home'
import { trackEvent } from './lib/firebase'
import type { RouteId, ThemeMode } from './types'

const Experience = lazy(() => import('./pages/Experience'))
const Projects = lazy(() => import('./pages/Projects'))
const Posts = lazy(() => import('./pages/Posts'))
const Publications = lazy(() => import('./pages/Publications'))
const Admin = lazy(() => import('./pages/Admin'))
const Account = lazy(() => import('./pages/Account'))

const VALID_ROUTES: RouteId[] = [
  'home',
  'experience',
  'projects',
  'posts',
  'publications',
  'admin',
  'account',
]

const ROUTE_META: Record<RouteId, { title: string; description: string }> = {
  home: {
    title: 'Saarthak Gupta — Software Engineer',
    description:
      'Portfolio and posts of Saarthak Gupta — Software Engineer II at Addepar working on distributed workflow platforms, fintech backends, and observability.',
  },
  experience: {
    title: 'Experience — Saarthak Gupta',
    description:
      'Career timeline of Saarthak Gupta across Addepar, Hatio Innovations, Paytm Payments Bank, and Aligarh Muslim University.',
  },
  projects: {
    title: 'Projects — Saarthak Gupta',
    description:
      'Open-source projects and published apps by Saarthak Gupta, including Q-slope Calculator and Movies Index on Google Play.',
  },
  posts: {
    title: 'Posts — Saarthak Gupta',
    description:
      'Posts, notes, and updates by Saarthak Gupta on Spring Boot, Java, distributed systems, and backend engineering.',
  },
  publications: {
    title: 'Research & Awards — Saarthak Gupta',
    description: 'Peer-reviewed publications, honors, and certifications of Saarthak Gupta.',
  },
  admin: {
    title: 'Admin — Saarthak Gupta',
    description: 'Site administration dashboard.',
  },
  account: {
    title: 'Account — Saarthak Gupta',
    description: 'Manage your sign-in session and saved bookmarks.',
  },
}

function parseHash(): RouteId {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase()
  if (raw === 'blog') {
    window.history.replaceState(null, '', '#/posts')
    return 'posts'
  }
  return VALID_ROUTES.includes(raw as RouteId) ? (raw as RouteId) : 'home'
}

export default function App() {
  const { t } = useTranslation()
  const [route, setRoute] = useState<RouteId>(parseHash)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('theme')
      return saved === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0b0d12' : '#ffffff')
    }
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  useEffect(() => {
    const meta = ROUTE_META[route] || ROUTE_META.home
    document.title = meta.title
    const descriptionTag = document.querySelector('meta[name="description"]')
    if (descriptionTag) {
      descriptionTag.setAttribute('content', meta.description)
    }
    trackEvent('page_view', { page_path: `/#/${route}`, page_title: meta.title })
  }, [route])

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash())
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-page text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-3 focus:py-2 focus:rounded-md focus:bg-surface focus:text-ink focus:border focus:border-rule focus:text-sm"
        >
          {t('nav.skipToContent')}
        </a>
        <Navbar route={route} theme={theme} onToggleTheme={toggleTheme} />
        <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-6 sm:px-8 lg:px-10">
          <Suspense fallback={<LoadingState label="Loading page..." className="pt-20" />}>
            {route === 'home' && <Home />}
            {route === 'experience' && <Experience />}
            {route === 'projects' && <Projects />}
            {route === 'posts' && <Posts />}
            {route === 'publications' && <Publications />}
            {route === 'admin' && <Admin />}
            {route === 'account' && <Account />}
          </Suspense>
        </main>
        <Footer />
      </div>
    </ErrorBoundary>
  )
}
