import { useEffect, useState } from 'react'

export interface GitHubRepoStat {
  stars: number
  pushedAt: string
}

const CACHE_KEY = 'gh_repo_stats_v1'
const CACHE_TTL_MS = 6 * 60 * 60 * 1000 // 6 hours

interface CachedPayload {
  timestamp: number
  stats: Record<string, GitHubRepoStat>
}

function readCache(): Record<string, GitHubRepoStat> | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedPayload
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null
    return parsed.stats
  } catch {
    return null
  }
}

export function useGitHubStats(username = 'saarthak08') {
  const [stats, setStats] = useState<Record<string, GitHubRepoStat>>(() => readCache() || {})

  useEffect(() => {
    const cached = readCache()
    if (cached) return

    let active = true
    fetch(`https://api.github.com/users/${username}/repos?per_page=100`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (repos: Array<{ name: string; stargazers_count: number; pushed_at: string }> | null) => {
          if (!active || !Array.isArray(repos)) return
          const next: Record<string, GitHubRepoStat> = {}
          for (const repo of repos) {
            next[repo.name] = {
              stars: repo.stargazers_count,
              pushedAt: repo.pushed_at,
            }
          }
          setStats(next)
          try {
            const payload: CachedPayload = { timestamp: Date.now(), stats: next }
            localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
          } catch {
            // ignore storage quota errors
          }
        },
      )
      .catch(() => {
        // gracefully keep static project data
      })

    return () => {
      active = false
    }
  }, [username])

  return stats
}
