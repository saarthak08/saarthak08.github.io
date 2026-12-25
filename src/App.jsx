import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Experience from './pages/Experience'
import Projects from './pages/Projects'
import Blog from './pages/Blog'
import Publications from './pages/Publications'

const VALID_ROUTES = ['home', 'experience', 'projects', 'blog', 'publications']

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
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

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
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-200">
      <Navbar route={route} theme={theme} onToggleTheme={toggleTheme} />
      <main className="flex-1">
        {route === 'home' && <Home />}
        {route === 'experience' && <Experience />}
        {route === 'projects' && <Projects />}
        {route === 'blog' && <Blog />}
        {route === 'publications' && <Publications />}
      </main>
      <Footer />
    </div>
  )
}
