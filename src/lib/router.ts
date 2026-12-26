import type { RouteId } from '../types'

const VALID_ROUTES: RouteId[] = [
  'home',
  'experience',
  'projects',
  'posts',
  'publications',
  'guestbook',
  'admin',
  'account',
]

export interface ParsedRoute {
  route: RouteId
  slug: string | null
}

function normalizeParts(rawPath: string): { parsed: ParsedRoute; canonical: string | null } {
  const parts = rawPath
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean)
  const first = (parts[0] || '').toLowerCase()
  const slug = parts[1] ? decodeURIComponent(parts.slice(1).join('/')) : null

  if (first === 'blog') {
    const canonical = slug ? `/posts/${encodeURIComponent(slug)}` : '/posts'
    return { parsed: { route: 'posts', slug }, canonical }
  }

  if (first === 'posts') {
    return { parsed: { route: 'posts', slug }, canonical: null }
  }

  if (!first) {
    return { parsed: { route: 'home', slug: null }, canonical: null }
  }

  return {
    parsed: {
      route: VALID_ROUTES.includes(first as RouteId) ? (first as RouteId) : 'home',
      slug: null,
    },
    canonical: null,
  }
}

export function parseLocation(): ParsedRoute {
  // Support legacy hash URLs like #/posts, #/blog, #/account by upgrading them cleanly
  if (window.location.hash.startsWith('#/')) {
    const rawHash = window.location.hash.slice(2)
    const { parsed, canonical } = normalizeParts(rawHash)
    const target =
      canonical ||
      (parsed.route === 'home'
        ? '/'
        : parsed.slug
          ? `/${parsed.route}/${encodeURIComponent(parsed.slug)}`
          : `/${parsed.route}`)
    window.history.replaceState(null, '', target)
    return parsed
  }

  const { parsed, canonical } = normalizeParts(window.location.pathname)
  if (canonical) {
    window.history.replaceState(null, '', canonical)
  }
  return parsed
}

export function navigateTo(path: string) {
  if (window.location.pathname === path && !window.location.hash) return
  window.history.pushState(null, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
