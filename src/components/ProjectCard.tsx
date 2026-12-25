import { Smartphone } from 'lucide-react'
import type { Project } from '../types'

interface ProjectCardProps {
  project: Project
  showCategory?: boolean
  maxTech?: number
}

export default function ProjectCard({ project, showCategory = false, maxTech }: ProjectCardProps) {
  const techList = maxTech ? project.tech.slice(0, maxTech) : project.tech
  const Heading = showCategory ? 'h2' : 'h3'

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
          {project.stars > 0 && (
            <span className="font-mono text-xs text-subtle shrink-0">{project.stars}★</span>
          )}
        </div>
        {showCategory && (
          <Heading className="mt-2 font-display text-xl font-semibold text-ink">
            {project.title}
          </Heading>
        )}
        <p className="mt-2.5 text-sm leading-relaxed text-muted">{project.description}</p>
      </div>

      <div className="mt-5 pt-4 border-t border-rule space-y-3">
        <p className="font-mono text-xs text-subtle">{techList.join(' · ')}</p>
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
