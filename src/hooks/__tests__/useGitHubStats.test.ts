import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useGitHubStats } from '../useGitHubStats'

describe('useGitHubStats', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fetches and caches live GitHub repo stats', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ name: 'Movies-Index', stargazers_count: 42, pushed_at: '2026-12-01' }],
    })
    vi.stubGlobal('fetch', mockFetch)

    const { result } = renderHook(() => useGitHubStats('saarthak08'))
    await waitFor(() => {
      expect(result.current['Movies-Index']).toEqual({ stars: 42, pushedAt: '2026-12-01' })
    })
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  it('reads stats from fresh localStorage cache without fetching', () => {
    localStorage.setItem(
      'gh_repo_stats_v1',
      JSON.stringify({
        timestamp: Date.now(),
        stats: { 'q-slope-calculator': { stars: 5, pushedAt: '2026-11-15' } },
      }),
    )
    const mockFetch = vi.fn()
    vi.stubGlobal('fetch', mockFetch)

    const { result } = renderHook(() => useGitHubStats('saarthak08'))
    expect(result.current['q-slope-calculator']).toEqual({ stars: 5, pushedAt: '2026-11-15' })
    expect(mockFetch).not.toHaveBeenCalled()
  })
})
