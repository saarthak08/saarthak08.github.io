import { ArrowUpRight } from 'lucide-react'
import { posts } from '../data/posts'
import { profile } from '../data/profile'

export default function Blog() {
  return (
    <div className="pt-14 sm:pt-20 space-y-12">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
            Writing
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
        {posts.map((post) => (
          <article
            key={post.slug}
            className="rounded-xl border border-rule bg-surface/60 p-7 sm:p-9"
          >
            <div className="font-mono text-xs text-subtle mb-3">
              {post.platform} · {post.date} · {post.readTime}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-snug">
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-accent transition-colors"
              >
                {post.title}
              </a>
            </h2>

            <p className="mt-4 text-base leading-relaxed text-muted max-w-3xl">{post.excerpt}</p>

            {post.highlights && (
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
                {post.tags.map((t) => `#${t}`).join('  ')}
              </span>
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#2563eb' }}
              >
                Read full article on {post.platform}
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="text-sm text-subtle border-t border-rule pt-6">
        More write-ups on Temporal workflows, distributed tracing, and PostgreSQL partitioning
        coming soon. Add new posts in{' '}
        <code className="font-mono text-muted">src/data/posts.js</code>.
      </p>
    </div>
  )
}
