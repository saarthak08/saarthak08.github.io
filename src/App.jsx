import { useEffect, useState } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Experience from './pages/Experience'
import Projects from './pages/Projects'
import Blog from './pages/Blog'
import Publications from './pages/Publications'

const VALID_ROUTES = ['home', 'experience', 'projects', 'blog', 'publications']

const ROUTE_TITLES = {
  home: 'Saarthak Gupta — Software Engineer',
  experience: 'Experience — Saarthak Gupta',
  projects: 'Projects — Saarthak Gupta',
  blog: 'Writing — Saarthak Gupta',
  publications: 'Research & Awards — Saarthak Gupta',
}

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase()
  return VALID_ROUTES.includes(raw) ? raw : 'home'
}

export default function App() {
  const [route, setRoute] = useState(parseHash)
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme') || 'dark'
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
    document.title = ROUTE_TITLES[route] || ROUTE_TITLES.home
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
          Skip to content
        </a>
        <Navbar route={route} theme={theme} onToggleTheme={toggleTheme} />
        <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-6 sm:px-8 lg:px-10">
          {route === 'home' && <Home />}
          {route === 'experience' && <Experience />}
          {route === 'projects' && <Projects />}
          {route === 'blog' && <Blog />}
          {route === 'publications' && <Publications />}
        </main>
        <Footer />
      </div>
    </ErrorBoundary>
  )
}
