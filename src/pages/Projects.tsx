import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight } from 'lucide-react'
import ProjectCard from '../components/ProjectCard'
import { profile } from '../data/profile'
import { useGitHubStats } from '../hooks/useGitHubStats'

const CATEGORIES = ['All', 'Mobile & Research', 'Full-Stack', 'Backend', 'Blockchain']

export default function Projects() {
  const { t } = useTranslation()
  const [active, setActive] = useState('All')
  const ghStats = useGitHubStats(profile.handle)

  const filtered =
    active === 'All'
      ? profile.projects
      : profile.projects.filter((project) => project.category === active)

  return (
    <div className="pt-14 sm:pt-20">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
            {t('projects.eyebrow')}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">
            {t('projects.title')}
          </h1>
          <p className="mt-3 text-base text-muted max-w-2xl">{t('projects.subtitle')}</p>
        </div>
        <a
          href={profile.socials.github}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-accent hover:underline inline-flex items-center gap-1 shrink-0"
        >
          {t('projects.browseGithub')}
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
                  ? 'btn-primary'
                  : 'border border-rule text-muted hover:text-ink hover:bg-surface'
              }`}
            >
              {t(`projects.categories.${category}`)}
            </button>
          )
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((project) => (
          <ProjectCard
            key={project.name}
            project={project}
            showCategory
            liveStat={ghStats[project.name]}
          />
        ))}
      </div>
    </div>
  )
}
