import { Smartphone } from 'lucide-react'
import type { GitHubRepoStat } from '../hooks/useGitHubStats'
import type { Project } from '../types'

interface ProjectCardProps {
  project: Project
  showCategory?: boolean
  maxTech?: number
  liveStat?: GitHubRepoStat
}

function formatUpdated(iso: string): string | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export default function ProjectCard({
  project,
  showCategory = false,
  maxTech,
  liveStat,
}: ProjectCardProps) {
  const techList = maxTech ? project.tech.slice(0, maxTech) : project.tech
  const Heading = showCategory ? 'h2' : 'h3'
  const stars = liveStat ? liveStat.stars : project.stars
  const updated = liveStat?.pushedAt ? formatUpdated(liveStat.pushedAt) : null

  return (
    <article className="rounded-xl border border-rule bg-surface/60 p-6 flex flex-col justify-between transition-colors hover:border-[var(--accent)]">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          {showCategory ? (
            <span className="font-mono text-xs text-accent">{project.category}</span>
          ) : (
            <Heading className="font-display text-lg font-semibold text-ink">
              {project.title}
            </Heading>
          )}
          {stars > 0 && <span className="font-mono text-xs text-subtle shrink-0">{stars}★</span>}
        </div>
        {showCategory && (
          <Heading className="mt-2 font-display text-xl font-semibold text-ink">
            {project.title}
          </Heading>
        )}
        <p className="mt-2.5 text-sm leading-relaxed text-muted">{project.description}</p>
      </div>

      <div className="mt-5 pt-4 border-t border-rule space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-mono text-xs text-subtle">{techList.join(' · ')}</p>
          {updated && (
            <span className="font-mono text-[11px] text-subtle shrink-0">Updated {updated}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-ink"
          >
            {showCategory ? 'Source' : 'GitHub'}
          </a>
          {project.demo && (
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline text-accent"
            >
              Web App ↗
            </a>
          )}
          {project.playStore && (
            <a
              href={project.playStore}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline text-accent inline-flex items-center gap-1"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Play Store
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
