import { ArrowRight, ArrowUpRight, Smartphone } from 'lucide-react'
import { profile } from '../data/profile'
import { posts } from '../data/posts'

export default function Home() {
  const featuredProjects = profile.projects.filter((p) => p.featured).slice(0, 6)
  const latestPost = posts[0]
  const paper = profile.publications[0]
  const moviesIndex = profile.projects.find((p) => p.name === 'Movies-Index')
  const qSlope = profile.projects.find((p) => p.name === 'q-slope-calculator')

  return (
    <div className="pt-14 sm:pt-20 space-y-20">
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-8">
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-4">
            {profile.role} @ {profile.company} · {profile.location}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] text-ink">
            {profile.name}
          </h1>

          <p className="mt-5 text-base sm:text-lg leading-relaxed text-muted max-w-2xl">
            {profile.bio[0]}
          </p>

          <p className="mt-3 text-base leading-relaxed text-muted max-w-2xl">
            Beyond backend work, I build and ship apps like{' '}
            <a
              href={qSlope?.demo || qSlope?.github}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-ink font-medium"
            >
              Q-slope Calculator
            </a>{' '}
            (published research tool for Flutter &amp; Android) and{' '}
            <a
              href={moviesIndex?.playStore || moviesIndex?.github}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-ink font-medium"
            >
              Movies Index
            </a>{' '}
            (15,000+ downloads on Google Play).
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#/projects"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: '#2563eb' }}
            >
              View Projects
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#/blog"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-surface transition-colors"
            >
              Read Writing
            </a>
            <a
              href={profile.resumeUrl}
              download="Saarthak_Gupta_Resume.pdf"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-muted hover:text-ink transition-colors"
            >
              Resume (PDF)
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
            <a href={`mailto:${profile.email}`} className="link-underline">
              {profile.email}
            </a>
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              GitHub
            </a>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              LinkedIn
            </a>
            <a
              href={profile.socials.scholar}
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              Google Scholar
            </a>
            <a
              href={profile.socials.devto}
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              DEV.to
            </a>
          </div>
        </div>

        <div className="lg:col-span-4 flex lg:justify-end">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-28 h-28 sm:w-36 sm:h-36 lg:w-52 lg:h-52 rounded-2xl object-cover border border-rule"
          />
        </div>
      </section>

      {/* Highlights */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-rule py-8">
        {profile.highlights.map((item) => (
          <div key={item.label}>
            <div className="font-display text-2xl sm:text-3xl font-bold text-ink">{item.value}</div>
            <div className="text-sm font-medium text-muted mt-1">{item.label}</div>
            <div className="text-xs text-subtle mt-0.5">{item.sub}</div>
          </div>
        ))}
      </section>

      {/* Featured Projects */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-subtle mb-1">
              Selected Work
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Featured Projects
            </h2>
          </div>
          <a href="#/projects" className="text-sm font-medium text-accent hover:underline shrink-0">
            All projects →
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredProjects.map((project) => (
            <article
              key={project.name}
              className="rounded-xl border border-rule bg-surface/60 p-6 flex flex-col justify-between transition-colors hover:border-[var(--accent)]"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold text-ink">{project.title}</h3>
                  {project.stars > 0 && (
                    <span className="font-mono text-xs text-subtle shrink-0">{project.stars}★</span>
                  )}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{project.description}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-rule space-y-3">
                <p className="font-mono text-xs text-subtle">
                  {project.tech.slice(0, 4).join(' · ')}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline text-ink"
                  >
                    GitHub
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
      </section>

      {/* Experience + Stack */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-t border-rule pt-14">
        <div className="lg:col-span-7">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-display text-2xl font-bold text-ink">Experience</h2>
            <a href="#/experience" className="text-sm font-medium text-accent hover:underline">
              Full timeline →
            </a>
          </div>
          <div className="divide-y divide-[var(--rule)] border-y border-rule">
            {profile.experience.map((job, i) => (
              <div
                key={`${job.company}-${job.role}-${i}`}
                className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
              >
                <div>
                  <span className="text-base font-medium text-ink">{job.role}</span>
                  <span className="text-sm text-muted"> · {job.company}</span>
                </div>
                <span className="font-mono text-xs text-subtle shrink-0">{job.period}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-bold text-ink mb-5">Core Stack</h2>
          <div className="space-y-4">
            {profile.skillGroups.map((group) => (
              <div key={group.title}>
                <div className="font-mono text-xs uppercase tracking-wider text-subtle mb-1">
                  {group.title}
                </div>
                <p className="text-sm leading-relaxed text-muted">{group.skills.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Writing & Research */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-rule pt-14">
        <a
          href="#/blog"
          className="group rounded-xl border border-rule bg-surface/60 p-6 hover:border-[var(--accent)] transition-colors flex flex-col justify-between"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent mb-2">
              Latest Article
            </p>
            <h3 className="font-display text-xl font-semibold text-ink group-hover:text-accent transition-colors">
              {latestPost.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">{latestPost.excerpt}</p>
          </div>
          <span className="mt-5 text-sm font-medium text-accent">Read article →</span>
        </a>

        <a
          href="#/publications"
          className="group rounded-xl border border-rule bg-surface/60 p-6 hover:border-[var(--accent)] transition-colors flex flex-col justify-between"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent mb-2">
              Published Research · 2025
            </p>
            <h3 className="font-display text-xl font-semibold text-ink group-hover:text-accent transition-colors">
              {paper.title}
            </h3>
            <p className="mt-2.5 font-mono text-xs text-subtle">
              {paper.venue} · {paper.citation}
            </p>
          </div>
          <span className="mt-5 text-sm font-medium text-accent">View paper &amp; awards →</span>
        </a>
      </section>
    </div>
  )
}
