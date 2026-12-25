import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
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
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-3">
            Open Source
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-ink">Projects</h1>
        </div>
        <a
          href={profile.socials.github}
          target="_blank"
          rel="noreferrer"
          className="text-[13px] text-muted link-underline inline-flex items-center gap-0.5 shrink-0"
        >
          Browse GitHub
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </header>

      <div className="mt-8 flex flex-wrap gap-5 border-b border-rule">
        {CATEGORIES.map((category) => {
          const isActive = active === category
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActive(category)}
              className={`relative pb-3 text-[13px] transition-colors cursor-pointer ${
                isActive ? 'text-ink font-medium' : 'text-muted hover:text-ink'
              }`}
            >
              {category}
              {isActive && (
                <span
                  className="absolute left-0 right-0 -bottom-[1px] h-[1.5px]"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              )}
            </button>
          )
        })}
      </div>

      <div className="divide-y divide-[var(--rule)]">
        {filtered.map((project) => (
          <article key={project.name} className="py-7">
            <div className="flex items-baseline justify-between gap-4">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h2 className="text-[17px] font-medium text-ink">{project.title}</h2>
                <span className="font-mono text-[11px] text-subtle">
                  {project.category}
                  {project.stars > 0 ? ` · ${project.stars}★` : ''}
                </span>
              </div>

              <div className="flex items-center gap-4 text-[13px] shrink-0">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline text-muted"
                >
                  Source
                </a>
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline text-accent font-medium"
                  >
                    Live ↗
                  </a>
                )}
              </div>
            </div>

            <p className="mt-2 text-[14px] leading-[1.65] text-muted max-w-2xl">
              {project.description}
            </p>

            <p className="mt-3 font-mono text-[11px] text-subtle">{project.tech.join(' · ')}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
