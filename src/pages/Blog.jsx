import { ArrowUpRight, BookOpen, Clock, PenLine } from 'lucide-react'
import { posts } from '../data/posts'
import { profile } from '../data/profile'
import { DevToIcon } from '../components/Icons'

export default function Blog() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
            Writing
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Blog
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Notes on backend architecture, Spring Boot, distributed systems, and engineering lessons
            learned along the way.
          </p>
        </div>

        <a
          href={profile.socials.devto}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
        >
          <DevToIcon className="w-4 h-4" />
          Follow on DEV.to
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>

      <div className="space-y-6">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-zinc-500 dark:text-zinc-400 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                <BookOpen className="w-3 h-3" />
                {post.platform}
              </span>
              <span>{post.date}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {post.readTime}
              </span>
            </div>

            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              >
                {post.title}
              </a>
            </h2>

            <p className="mt-3 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {post.excerpt}
            </p>

            {post.highlights && (
              <div className="mt-5">
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5">
                  Key Takeaways
                </h3>
                <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-300 list-disc pl-5 marker:text-emerald-500">
                  {post.highlights.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {post.snippet && (
              <pre className="mt-5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 p-4 overflow-x-auto text-xs font-mono text-zinc-800 dark:text-emerald-300">
                <code>{post.snippet}</code>
              </pre>
            )}

            <div className="mt-6 pt-5 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-md text-xs font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <a
                href={post.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
              >
                Read full article on {post.platform}
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </article>
        ))}

        {/* Coming soon card */}
        <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700/80 bg-zinc-100/50 dark:bg-zinc-900/20 p-6 flex items-start gap-4">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
            <PenLine className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
              More posts coming soon
            </h3>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Planning future write-ups on Temporal workflows, distributed tracing, and PostgreSQL
              partitioning. Adding a new post is as simple as appending an entry to{' '}
              <code className="text-xs px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800">
                src/data/posts.js
              </code>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
