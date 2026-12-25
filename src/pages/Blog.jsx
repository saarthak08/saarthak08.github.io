import { ArrowUpRight } from 'lucide-react'
import { posts } from '../data/posts'
import { profile } from '../data/profile'

export default function Blog() {
  return (
    <div className="pt-14 sm:pt-20 space-y-14">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-3">
            Writing
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-ink">Blog</h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted max-w-xl">
            Notes on backend architecture, Spring Boot, distributed systems, and engineering lessons
            learned along the way.
          </p>
        </div>
        <a
          href={profile.socials.devto}
          target="_blank"
          rel="noreferrer"
          className="text-[13px] text-muted link-underline inline-flex items-center gap-0.5 shrink-0"
        >
          DEV.to profile
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </header>

      <div className="border-t border-rule divide-y divide-[var(--rule)]">
        {posts.map((post) => (
          <article key={post.slug} className="py-10">
            <div className="font-mono text-[11px] text-subtle mb-3">
              {post.platform} · {post.date} · {post.readTime}
            </div>

            <h2 className="font-serif-display text-3xl sm:text-4xl leading-[1.12] text-ink">
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-accent transition-colors"
              >
                {post.title}
              </a>
            </h2>

            <p className="mt-4 text-[15px] leading-[1.7] text-muted">{post.excerpt}</p>

            {post.highlights && (
              <ul className="mt-6 space-y-2 text-[14px] leading-relaxed text-muted list-disc pl-4 border-l border-rule ml-1">
                {post.highlights.map((item, i) => (
                  <li key={i} className="ml-3">
                    {item}
                  </li>
                ))}
              </ul>
            )}

            {post.snippet && (
              <pre className="mt-6 rounded-md bg-surface border border-rule p-4 overflow-x-auto text-[12px] font-mono text-ink leading-relaxed">
                <code>{post.snippet}</code>
              </pre>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <span className="font-mono text-[11px] text-subtle">
                {post.tags.map((t) => `#${t}`).join('  ')}
              </span>
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="link-underline text-accent text-[14px] font-medium inline-flex items-center gap-0.5"
              >
                Read full article on {post.platform}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="text-[13px] text-subtle border-t border-rule pt-6">
        More write-ups on Temporal workflows, distributed tracing, and PostgreSQL partitioning
        coming soon. New entries live in{' '}
        <code className="font-mono text-[12px] text-muted">src/data/posts.js</code>.
      </p>
    </div>
  )
}
