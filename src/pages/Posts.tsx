import { useEffect, useMemo, useState, type FormEvent } from 'react'
import Markdown from 'react-markdown'
import { useTranslation } from 'react-i18next'
import { onAuthStateChanged, type User } from 'firebase/auth'
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  Eye,
  Heart,
  Link2,
  MessageSquare,
  Rss,
  Search,
  Trash2,
} from 'lucide-react'
import { LoadingState, Spinner } from '../components/Loader'
import MermaidDiagram from '../components/MermaidDiagram'
import type { Post, PostComment, PostStats } from '../types'
import { posts as staticPosts } from '../data/posts'
import { profile } from '../data/profile'
import { ADMIN_EMAIL, auth, isFirebaseConfigured, trackEvent } from '../lib/firebase'
import {
  addComment,
  deleteComment,
  fetchComments,
  fetchPostStats,
  fetchPublishedPosts,
  fetchUserBookmarks,
  incrementPostLike,
  incrementPostView,
  saveUserBookmarks,
} from '../lib/firebaseService'

interface PostsProps {
  activeSlug?: string | null
}

function getStoredList(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]') as string[]
  } catch {
    return []
  }
}

export default function Posts({ activeSlug = null }: PostsProps) {
  const { t } = useTranslation()
  const [posts, setPosts] = useState<Post[]>(staticPosts)
  const [stats, setStats] = useState<Record<string, PostStats>>({})
  const [commentsBySlug, setCommentsBySlug] = useState<Record<string, PostComment[]>>({})
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyDraft, setReplyDraft] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [expandedSlug, setExpandedSlug] = useState<string | null>(activeSlug)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)
  const [likedSlugs, setLikedSlugs] = useState<string[]>(() => getStoredList('likedPosts'))
  const [bookmarks, setBookmarks] = useState<string[]>(() => getStoredList('bookmarks'))
  const [loadingRemote, setLoadingRemote] = useState(isFirebaseConfigured)
  const [commentingSlug, setCommentingSlug] = useState<string | null>(null)
  const [replyingBusy, setReplyingBusy] = useState(false)
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null)
  const [bookmarkingSlug, setBookmarkingSlug] = useState<string | null>(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return
    return onAuthStateChanged(auth, (u) => setUser(u))
  }, [])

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
        let viewed: string[] = []
        try {
          viewed = JSON.parse(sessionStorage.getItem(viewedKey) || '[]') as string[]
        } catch {
          viewed = []
        }

        const nextStats: Record<string, PostStats> = {}
        const nextComments: Record<string, PostComment[]> = {}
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
            try {
              nextComments[post.slug] = await fetchComments(post.slug)
            } catch {
              nextComments[post.slug] = []
            }
          }),
        )

        try {
          sessionStorage.setItem(viewedKey, JSON.stringify(viewed))
        } catch {
          // ignore storage errors
        }

        if (active) {
          setStats(nextStats)
          setCommentsBySlug(nextComments)
        }
      } catch {
        // gracefully keep static posts when Firebase is unreachable
      } finally {
        if (active) setLoadingRemote(false)
      }
    })()

    return () => {
      active = false
    }
  }, [])

  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    for (const post of posts) {
      for (const tag of post.tags || []) {
        tagSet.add(tag)
      }
    }
    return Array.from(tagSet).sort()
  }, [posts])

  const visiblePosts = useMemo(() => {
    if (activeSlug) {
      return posts.filter((p) => p.slug === activeSlug)
    }
    const q = searchQuery.trim().toLowerCase()
    return posts.filter((post) => {
      const matchesTag = !selectedTag || (post.tags || []).includes(selectedTag)
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        (post.tags || []).some((tg) => tg.toLowerCase().includes(q))
      return matchesTag && matchesSearch
    })
  }, [posts, activeSlug, searchQuery, selectedTag])

  const handleCopyLink = async (slug: string) => {
    const url = `${window.location.origin}/posts/${slug}`
    try {
      await navigator.clipboard.writeText(url)
      setCopiedSlug(slug)
      window.setTimeout(() => setCopiedSlug((prev) => (prev === slug ? null : prev)), 2000)
    } catch {
      window.history.pushState(null, '', `/posts/${slug}`)
    }
  }

  const handleLike = async (slug: string) => {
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

  const handleBookmark = async (slug: string) => {
    const exists = bookmarks.includes(slug)
    const updated = exists ? bookmarks.filter((b) => b !== slug) : [...bookmarks, slug]
    setBookmarks(updated)
    setBookmarkingSlug(slug)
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
    } finally {
      setBookmarkingSlug(null)
    }
  }

  const handleAddComment = async (e: FormEvent<HTMLFormElement>, slug: string) => {
    e.preventDefault()
    const text = (commentDrafts[slug] || '').trim()
    if (!user || !text) return
    setActionError('')
    setCommentingSlug(slug)
    try {
      await addComment({
        slug,
        uid: user.uid,
        authorName: user.displayName || user.email?.split('@')[0] || 'Reader',
        text,
      })
      setCommentDrafts((prev) => ({ ...prev, [slug]: '' }))
      const updated = await fetchComments(slug)
      setCommentsBySlug((prev) => ({ ...prev, [slug]: updated }))
      trackEvent('add_comment', { slug })
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not post comment.')
    } finally {
      setCommentingSlug(null)
    }
  }

  const handleDeleteComment = async (slug: string, commentId: string) => {
    setActionError('')
    setDeletingCommentId(commentId)
    try {
      await deleteComment(commentId)
      const updated = await fetchComments(slug)
      setCommentsBySlug((prev) => ({ ...prev, [slug]: updated }))
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete comment.')
    } finally {
      setDeletingCommentId(null)
    }
  }

  const handleAddReply = async (e: FormEvent<HTMLFormElement>, slug: string, parentId: string) => {
    e.preventDefault()
    const text = replyDraft.trim()
    if (!user || !text) return
    setActionError('')
    setReplyingBusy(true)
    try {
      await addComment({
        slug,
        uid: user.uid,
        authorName: user.displayName || user.email?.split('@')[0] || 'Reader',
        text,
        parentId,
      })
      setReplyDraft('')
      setReplyingTo(null)
      const updated = await fetchComments(slug)
      setCommentsBySlug((prev) => ({ ...prev, [slug]: updated }))
      trackEvent('add_reply', { slug })
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not post reply.')
    } finally {
      setReplyingBusy(false)
    }
  }

  return (
    <div className="pt-14 sm:pt-20 space-y-10">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          {activeSlug && (
            <a
              href="/posts"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline mb-3"
            >
              <ArrowLeft className="w-4 h-4" />
              All posts
            </a>
          )}
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
            {t('posts.eyebrow')}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">
            {t('posts.title')}
          </h1>
          <p className="mt-3 text-base text-muted max-w-2xl">{t('posts.subtitle')}</p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <a
            href="/feed.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-muted hover:text-accent inline-flex items-center gap-1.5 transition-colors"
            title="RSS Feed"
          >
            <Rss className="w-4 h-4" />
            RSS
          </a>
          <a
            href={profile.socials.devto}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-accent hover:underline inline-flex items-center gap-1"
          >
            {t('posts.devtoProfile')}
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </header>

      {!activeSlug && (
        <div className="space-y-4 border-b border-rule pb-5">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search posts by title or tag..."
              aria-label="Search posts"
              className="w-full rounded-lg border border-rule bg-surface/60 pl-10 pr-3.5 py-2 text-sm text-ink placeholder:text-subtle focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                  selectedTag === null
                    ? 'btn-primary'
                    : 'border border-rule text-muted hover:text-ink hover:bg-surface'
                }`}
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag((prev) => (prev === tag ? null : tag))}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                    selectedTag === tag
                      ? 'btn-primary'
                      : 'border border-rule text-muted hover:text-ink hover:bg-surface'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {loadingRemote && <LoadingState label="Syncing latest posts..." className="py-1" />}
      {actionError && <p className="text-sm text-red-500">{actionError}</p>}

      {visiblePosts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-rule p-8 text-center space-y-2">
          <p className="text-sm text-muted">
            {activeSlug ? 'Post not found.' : 'No posts match your search or tag filter.'}
          </p>
          {activeSlug && (
            <a href="/posts" className="text-sm font-medium text-accent hover:underline">
              Browse all posts
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {visiblePosts.map((post) => {
            const postStats = stats[post.slug]
            const isLiked = likedSlugs.includes(post.slug)
            const postComments = commentsBySlug[post.slug] || []

            return (
              <article
                key={post.slug}
                className="rounded-xl border border-rule bg-surface/60 p-5 sm:p-8"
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
                      onClick={() => handleCopyLink(post.slug)}
                      aria-label={`Copy link to ${post.title}`}
                      title="Copy shareable link"
                      className="inline-flex items-center gap-1 hover:text-accent transition-colors cursor-pointer"
                    >
                      {copiedSlug === post.slug ? (
                        <Check className="w-3.5 h-3.5 text-accent" />
                      ) : (
                        <Link2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBookmark(post.slug)}
                      disabled={bookmarkingSlug === post.slug}
                      aria-label={
                        bookmarks.includes(post.slug)
                          ? `${t('posts.removeBookmark')} for ${post.title}`
                          : `${t('posts.bookmark')} ${post.title}`
                      }
                      className={`inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-60 ${
                        bookmarks.includes(post.slug) ? 'text-accent' : 'hover:text-accent'
                      }`}
                    >
                      {bookmarkingSlug === post.slug ? (
                        <Spinner className="w-3.5 h-3.5" />
                      ) : (
                        <Bookmark
                          className={`w-3.5 h-3.5 ${
                            bookmarks.includes(post.slug) ? 'fill-current' : ''
                          }`}
                        />
                      )}
                    </button>
                  </div>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-snug">
                  <a href={`/posts/${post.slug}`} className="hover:text-accent transition-colors">
                    {post.title}
                  </a>
                </h2>

                <p className="mt-4 text-base leading-relaxed text-muted max-w-3xl">
                  {post.excerpt}
                </p>

                {post.highlights && post.highlights.length > 0 && (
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

                {post.body && (
                  <div className="mt-6 space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSlug((prev) => (prev === post.slug ? null : post.slug))
                      }
                      className="text-sm font-medium text-accent hover:underline cursor-pointer"
                    >
                      {expandedSlug === post.slug ? t('posts.hideArticle') : t('posts.readHere')}
                    </button>
                    {expandedSlug === post.slug && (
                      <div className="rounded-lg border border-rule bg-page p-5 sm:p-6 text-sm sm:text-[15px] leading-relaxed text-ink space-y-3 max-w-3xl">
                        <Markdown
                          components={{
                            code({ className, children, ...props }) {
                              const match = /language-(\w+)/.exec(className || '')
                              if (match && match[1] === 'mermaid') {
                                return (
                                  <MermaidDiagram chart={String(children).replace(/\n$/, '')} />
                                )
                              }
                              return (
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              )
                            },
                          }}
                        >
                          {post.body}
                        </Markdown>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-7 pt-5 border-t border-rule flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-xs text-subtle">
                    {(post.tags || []).map((tItem) => `#${tItem}`).join('  ')}
                  </span>
                  {post.url && (
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold"
                    >
                      {t('posts.readFull')} {post.platform}
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </div>

                {/* Comments (shown when Firebase is configured) */}
                {isFirebaseConfigured && (
                  <div className="mt-6 pt-5 border-t border-rule space-y-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-ink">
                      <MessageSquare className="w-4 h-4 text-accent" />
                      {t('posts.comments')} ({postComments.length})
                    </div>

                    {loadingRemote && postComments.length === 0 ? (
                      <LoadingState label="Loading comments..." className="py-1" />
                    ) : postComments.length === 0 ? (
                      <p className="text-xs text-subtle">{t('posts.noComments')}</p>
                    ) : (
                      <div className="space-y-3">
                        {postComments
                          .filter((c) => !c.parentId)
                          .map((c) => {
                            const canDelete =
                              user && (user.uid === c.uid || user.email === ADMIN_EMAIL)
                            const replies = postComments.filter((r) => r.parentId === c.id)

                            return (
                              <div key={c.id} className="space-y-2">
                                <div className="rounded-lg border border-rule bg-page p-3 space-y-2">
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <span className="text-xs font-semibold text-ink">
                                        {c.authorName}
                                      </span>
                                      <p className="text-sm text-muted mt-0.5 whitespace-pre-wrap">
                                        {c.text}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      {user && user.emailVerified && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setReplyingTo(replyingTo === c.id ? null : c.id)
                                            setReplyDraft('')
                                          }}
                                          className="text-xs text-subtle hover:text-accent cursor-pointer"
                                        >
                                          {t('posts.reply')}
                                        </button>
                                      )}
                                      {canDelete && (
                                        <button
                                          type="button"
                                          disabled={deletingCommentId === c.id}
                                          onClick={() => handleDeleteComment(post.slug, c.id)}
                                          aria-label={t('posts.deleteComment')}
                                          className="p-1 text-subtle hover:text-red-500 cursor-pointer disabled:opacity-60"
                                        >
                                          {deletingCommentId === c.id ? (
                                            <Spinner className="w-3.5 h-3.5" />
                                          ) : (
                                            <Trash2 className="w-3.5 h-3.5" />
                                          )}
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {replyingTo === c.id && (
                                    <form
                                      onSubmit={(e) => handleAddReply(e, post.slug, c.id)}
                                      className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-rule"
                                    >
                                      <input
                                        type="text"
                                        required
                                        maxLength={1000}
                                        placeholder={t('posts.replyPlaceholder')}
                                        value={replyDraft}
                                        onChange={(e) => setReplyDraft(e.target.value)}
                                        className="flex-1 rounded-lg border border-rule bg-surface px-3 py-1.5 text-sm text-ink"
                                      />
                                      <div className="flex gap-2">
                                        <button
                                          type="submit"
                                          disabled={replyingBusy}
                                          className="btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-60"
                                        >
                                          {replyingBusy && <Spinner className="w-3 h-3" />}
                                          {t('posts.sendReply')}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setReplyingTo(null)}
                                          className="px-3 py-1.5 rounded-lg text-xs border border-rule text-muted hover:text-ink cursor-pointer"
                                        >
                                          {t('posts.cancel')}
                                        </button>
                                      </div>
                                    </form>
                                  )}
                                </div>

                                {replies.length > 0 && (
                                  <div className="ml-5 sm:ml-8 pl-3 border-l-2 border-rule space-y-2">
                                    {replies.map((r) => {
                                      const canDeleteReply =
                                        user && (user.uid === r.uid || user.email === ADMIN_EMAIL)
                                      return (
                                        <div
                                          key={r.id}
                                          className="rounded-lg border border-rule bg-page/70 p-3 flex items-start justify-between gap-3"
                                        >
                                          <div>
                                            <span className="text-xs font-semibold text-ink">
                                              {r.authorName}
                                            </span>
                                            <p className="text-sm text-muted mt-0.5 whitespace-pre-wrap">
                                              {r.text}
                                            </p>
                                          </div>
                                          {canDeleteReply && (
                                            <button
                                              type="button"
                                              disabled={deletingCommentId === r.id}
                                              onClick={() => handleDeleteComment(post.slug, r.id)}
                                              aria-label={t('posts.deleteComment')}
                                              className="p-1 text-subtle hover:text-red-500 cursor-pointer shrink-0 disabled:opacity-60"
                                            >
                                              {deletingCommentId === r.id ? (
                                                <Spinner className="w-3.5 h-3.5" />
                                              ) : (
                                                <Trash2 className="w-3.5 h-3.5" />
                                              )}
                                            </button>
                                          )}
                                        </div>
                                      )
                                    })}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                      </div>
                    )}

                    {user && user.emailVerified ? (
                      <form
                        onSubmit={(e) => handleAddComment(e, post.slug)}
                        className="flex flex-col sm:flex-row gap-2"
                      >
                        <input
                          type="text"
                          required
                          maxLength={1000}
                          placeholder={t('posts.commentPlaceholder')}
                          value={commentDrafts[post.slug] || ''}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({ ...prev, [post.slug]: e.target.value }))
                          }
                          className="flex-1 rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink"
                        />
                        <button
                          type="submit"
                          disabled={commentingSlug === post.slug}
                          className="btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer shrink-0 disabled:opacity-60"
                        >
                          {commentingSlug === post.slug && <Spinner className="w-3.5 h-3.5" />}
                          {t('posts.postComment')}
                        </button>
                      </form>
                    ) : user ? (
                      <p className="text-xs text-muted">
                        Please verify your email to comment.{' '}
                        <a href="/account" className="link-underline text-accent font-medium">
                          {t('nav.account')}
                        </a>
                      </p>
                    ) : (
                      <p className="text-xs text-muted">
                        {t('posts.signInToComment')}{' '}
                        <a href="/account" className="link-underline text-accent font-medium">
                          {t('posts.goToAccount')}
                        </a>
                      </p>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
