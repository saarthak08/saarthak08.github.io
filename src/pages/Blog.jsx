import { useEffect, useState } from 'react'
import { ArrowUpRight, Bookmark, Eye, Heart } from 'lucide-react'
import { posts as staticPosts } from '../data/posts'
import { profile } from '../data/profile'
import { auth, isFirebaseConfigured, trackEvent } from '../lib/firebase'
import {
  fetchPostStats,
  fetchPublishedPosts,
  fetchUserBookmarks,
  incrementPostLike,
  incrementPostView,
  saveUserBookmarks,
} from '../lib/firebaseService'

function getStoredList(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]')
  } catch {
    return []
  }
}

export default function Blog() {
  const [posts, setPosts] = useState(staticPosts)
  const [stats, setStats] = useState({})
  const [likedSlugs, setLikedSlugs] = useState(() => getStoredList('likedPosts'))
  const [bookmarks, setBookmarks] = useState(() => getStoredList('bookmarks'))

  useEffect(() => {
    if (!isFirebaseConfigured) return

    let active = true
    ;(async () => {
      try {
        const remotePosts = await fetchPublishedPosts()
        const existingSlugs = new Set(staticPosts.map((p) => p.slug))
        const merged = [...remotePosts.filter((p) => !existingSlugs.has(p.slug)), ...staticPosts]
        if (active) setPosts(merged)

        const viewedKey = 'viewedPosts'
        let viewed = []
        try {
          viewed = JSON.parse(sessionStorage.getItem(viewedKey) || '[]')
        } catch {
          viewed = []
        }

        const nextStats = {}
        await Promise.all(
          merged.map(async (post) => {
            if (!viewed.includes(post.slug)) {
              try {
                await incrementPostView(post.slug)
                viewed.push(post.slug)
              } catch {
                // ignore view increment failure
              }
            }
            try {
              nextStats[post.slug] = await fetchPostStats(post.slug)
            } catch {
              nextStats[post.slug] = { views: 0, likes: 0 }
            }
          }),
        )

        try {
          sessionStorage.setItem(viewedKey, JSON.stringify(viewed))
        } catch {
          // ignore storage errors
        }

        if (active) setStats(nextStats)
      } catch {
        // gracefully keep static posts when Firebase is unreachable
      }
    })()

    return () => {
      active = false
    }
  }, [])

  const handleLike = async (slug) => {
    if (!isFirebaseConfigured || likedSlugs.includes(slug)) return
    const updated = [...likedSlugs, slug]
    setLikedSlugs(updated)
    setStats((prev) => ({
      ...prev,
      [slug]: {
        views: prev[slug]?.views || 0,
        likes: (prev[slug]?.likes || 0) + 1,
      },
    }))
    try {
      localStorage.setItem('likedPosts', JSON.stringify(updated))
      await incrementPostLike(slug)
      trackEvent('like_post', { slug })
    } catch {
      // keep optimistic UI clean
    }
  }

  const handleBookmark = async (slug) => {
    const exists = bookmarks.includes(slug)
    const updated = exists ? bookmarks.filter((b) => b !== slug) : [...bookmarks, slug]
    setBookmarks(updated)
    try {
      localStorage.setItem('bookmarks', JSON.stringify(updated))
      const uid = auth?.currentUser?.uid
      if (uid) {
        const remote = await fetchUserBookmarks(uid)
        const synced = exists
          ? remote.filter((b) => b !== slug)
          : Array.from(new Set([...remote, slug]))
        await saveUserBookmarks(uid, synced)
      }
      trackEvent(exists ? 'remove_bookmark' : 'add_bookmark', { slug })
    } catch {
      // keep local bookmark state
    }
  }

  return (
    <div className="pt-14 sm:pt-20 space-y-12">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
            Blog
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">Blog</h1>
          <p className="mt-3 text-base text-muted max-w-2xl">
            Notes on backend architecture, Spring Boot, distributed systems, and engineering lessons
            learned along the way.
          </p>
        </div>
        <a
          href={profile.socials.devto}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-accent hover:underline inline-flex items-center gap-1 shrink-0"
        >
          DEV.to profile
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </header>

      <div className="space-y-6">
        {posts.map((post) => {
          const postStats = stats[post.slug]
          const isLiked = likedSlugs.includes(post.slug)

          return (
            <article
              key={post.slug}
              className="rounded-xl border border-rule bg-surface/60 p-7 sm:p-9"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="font-mono text-xs text-subtle">
                  {post.platform} · {post.date} · {post.readTime}
                </div>

                <div className="flex items-center gap-4 text-xs font-mono text-subtle">
                  {isFirebaseConfigured && postStats && (
                    <>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {postStats.views}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleLike(post.slug)}
                        disabled={isLiked}
                        aria-label={`Like ${post.title}`}
                        className={`inline-flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-default ${
                          isLiked ? 'text-accent' : 'hover:text-accent'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                        {postStats.likes}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => handleBookmark(post.slug)}
                    aria-label={
                      bookmarks.includes(post.slug)
                        ? `Remove bookmark for ${post.title}`
                        : `Bookmark ${post.title}`
                    }
                    className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      bookmarks.includes(post.slug) ? 'text-accent' : 'hover:text-accent'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        bookmarks.includes(post.slug) ? 'fill-current' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-snug">
                {post.url ? (
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    {post.title}
                  </a>
                ) : (
                  post.title
                )}
              </h2>

              <p className="mt-4 text-base leading-relaxed text-muted max-w-3xl">{post.excerpt}</p>

              {post.highlights?.length > 0 && (
                <ul className="mt-6 space-y-2 text-sm sm:text-[15px] leading-relaxed text-muted list-disc pl-5 max-w-3xl">
                  {post.highlights.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}

              {post.snippet && (
                <pre className="mt-6 rounded-lg bg-page border border-rule p-5 overflow-x-auto text-xs sm:text-sm font-mono text-ink leading-relaxed max-w-3xl">
                  <code>{post.snippet}</code>
                </pre>
              )}

              <div className="mt-7 pt-5 border-t border-rule flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono text-xs text-subtle">
                  {(post.tags || []).map((t) => `#${t}`).join('  ')}
                </span>
                {post.url && (
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold"
                  >
                    Read full article on {post.platform}
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
