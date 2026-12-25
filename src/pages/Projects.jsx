import { useState } from 'react'
import { ArrowUpRight, ExternalLink, Star } from 'lucide-react'
import { profile } from '../data/profile'
import { GitHubIcon } from '../components/Icons'

const CATEGORIES = ['All', 'Mobile & Research', 'Full-Stack', 'Backend', 'Blockchain']

export default function Projects() {
  const [active, setActive] = useState('All')

  const filtered =
    active === 'All'
      ? profile.projects
      : profile.projects.filter((project) => project.category === active)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
            Open Source
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Projects
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Selected open-source apps, research tools, and backend services from my GitHub.
          </p>
        </div>

        <a
          href={profile.socials.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
        >
          <GitHubIcon className="w-4 h-4" />
          Browse all on GitHub
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((category) => {
          const isActive = active === category
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActive(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-200/70 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/40'
              }`}
            >
              {category}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((project) => (
          <article
            key={project.name}
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 flex flex-col justify-between hover:border-emerald-500/50 transition-colors"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {project.category}
                  </span>
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {project.title}
                  </h2>
                </div>
                {project.stars > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-500 dark:text-zinc-400 shrink-0">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                    {project.stars}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {project.description}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded text-[11px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-3 text-xs font-medium">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  <GitHubIcon className="w-3.5 h-3.5" />
                  Source
                </a>
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Live Demo
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
