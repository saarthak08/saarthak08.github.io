import { useState } from 'react'
import { ArrowUpRight, Smartphone } from 'lucide-react'
import { profile } from '../data/profile'

const CATEGORIES = ['All', 'Mobile & Research', 'Full-Stack', 'Backend', 'Blockchain']

export default function Projects() {
  const [active, setActive] = useState('All')

  const filtered =
    active === 'All'
      ? profile.projects
      : profile.projects.filter((project) => project.category === active)

  return (
    <div className="pt-14 sm:pt-20">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
            Open Source &amp; Apps
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">Projects</h1>
          <p className="mt-3 text-base text-muted max-w-2xl">
            Published apps, research tools, and open-source backend and full-stack projects.
          </p>
        </div>
        <a
          href={profile.socials.github}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-accent hover:underline inline-flex items-center gap-1 shrink-0"
        >
          Browse all on GitHub
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </header>

      <div className="mt-8 flex flex-wrap gap-2 border-b border-rule pb-5">
        {CATEGORIES.map((category) => {
          const isActive = active === category
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActive(category)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'text-white'
                  : 'border border-rule text-muted hover:text-ink hover:bg-surface'
              }`}
              style={isActive ? { backgroundColor: '#2563eb' } : undefined}
            >
              {category}
            </button>
          )
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((project) => (
          <article
            key={project.name}
            className="rounded-xl border border-rule bg-surface/60 p-6 flex flex-col justify-between transition-colors hover:border-[var(--accent)]"
          >
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-xs text-accent">{project.category}</span>
                {project.stars > 0 && (
                  <span className="font-mono text-xs text-subtle">{project.stars}★</span>
                )}
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-ink">{project.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{project.description}</p>
            </div>

            <div className="mt-5 pt-4 border-t border-rule space-y-3">
              <p className="font-mono text-xs text-subtle">{project.tech.join(' · ')}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline text-ink"
                >
                  Source
                </a>
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline text-accent"
                  >
                    Web App ↗
                  </a>
                )}
                {project.playStore && (
                  <a
                    href={project.playStore}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline text-accent inline-flex items-center gap-1"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Play Store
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
