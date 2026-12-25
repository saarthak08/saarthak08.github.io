import { ArrowUpRight } from 'lucide-react'
import { profile } from '../data/profile'
import { posts } from '../data/posts'

export default function Home() {
  const featuredProjects = profile.projects.filter((p) => p.featured).slice(0, 5)
  const latestPost = posts[0]
  const paper = profile.publications[0]

  return (
    <div className="pt-14 sm:pt-20 space-y-20">
      {/* Intro */}
      <section className="flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-8">
        <div className="max-w-xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-4">
            {profile.role} @ {profile.company} · {profile.location}
          </p>

          <h1 className="font-serif-display text-5xl sm:text-6xl leading-[1.03] text-ink">
            {profile.name}
          </h1>

          <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-muted">
            {profile.bio.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
            <a
              href={profile.resumeUrl}
              download="Saarthak_Gupta_Resume.pdf"
              className="link-underline text-accent font-medium inline-flex items-center gap-0.5"
            >
              Resume (PDF)
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a href={`mailto:${profile.email}`} className="link-underline text-ink">
              Email
            </a>
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-muted"
            >
              GitHub
            </a>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-muted"
            >
              LinkedIn
            </a>
            <a
              href={profile.socials.scholar}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-muted"
            >
              Scholar
            </a>
            <a
              href={profile.socials.devto}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-muted"
            >
              DEV.to
            </a>
          </div>
        </div>

        <img
          src={profile.avatarUrl}
          alt={profile.name}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover grayscale hover:grayscale-0 transition-all duration-300 border border-rule shrink-0"
        />
      </section>

      {/* Experience Snapshot */}
      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
            Experience
          </h2>
          <a href="#/experience" className="text-[13px] text-muted link-underline">
            Full timeline
          </a>
        </div>

        <div className="border-t border-rule divide-y divide-[var(--rule)]">
          {profile.experience.map((job, i) => (
            <div
              key={`${job.company}-${job.role}-${i}`}
              className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                <span className="text-[15px] font-medium text-ink">{job.role}</span>
                <span className="text-[14px] text-muted">· {job.company}</span>
              </div>
              <span className="font-mono text-[12px] text-subtle shrink-0">{job.period}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Selected Projects Index */}
      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
            Selected Work
          </h2>
          <a href="#/projects" className="text-[13px] text-muted link-underline">
            All projects
          </a>
        </div>

        <div className="border-t border-rule divide-y divide-[var(--rule)]">
          {featuredProjects.map((project) => (
            <a
              key={project.name}
              href={project.demo || project.github}
              target="_blank"
              rel="noreferrer"
              className="group py-4 flex items-baseline justify-between gap-4 hover:bg-[var(--surface)] -mx-3 px-3 rounded-md transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[15px] font-medium text-ink group-hover:text-accent transition-colors">
                    {project.title}
                  </span>
                  <span className="hidden sm:inline font-mono text-[11px] text-subtle">
                    {project.language}
                    {project.stars > 0 ? ` · ${project.stars}★` : ''}
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-muted line-clamp-1">{project.description}</p>
              </div>
              <ArrowUpRight className="w-4 h-4 text-subtle group-hover:text-accent shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          ))}
        </div>
      </section>

      {/* Writing & Research */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-10 border-t border-rule pt-10">
        <div>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-3">
            Writing
          </h2>
          <a href="#/blog" className="group block">
            <h3 className="font-serif-display text-2xl leading-snug text-ink group-hover:text-accent transition-colors">
              {latestPost.title}
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{latestPost.excerpt}</p>
            <span className="mt-3 inline-block text-[13px] text-accent">Read article →</span>
          </a>
        </div>

        <div>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-3">
            Published Research
          </h2>
          <a href="#/publications" className="group block">
            <h3 className="font-serif-display text-2xl leading-snug text-ink group-hover:text-accent transition-colors">
              {paper.title}
            </h3>
            <p className="mt-2 font-mono text-[11px] text-subtle">
              {paper.venue} · {paper.citation}
            </p>
            <span className="mt-3 inline-block text-[13px] text-accent">
              View paper &amp; awards →
            </span>
          </a>
        </div>
      </section>

      {/* Stack */}
      <section className="border-t border-rule pt-10">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-5">
          Core Stack
        </h2>
        <div className="space-y-4">
          {profile.skillGroups.map((group) => (
            <div
              key={group.title}
              className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-[14px]"
            >
              <div className="sm:col-span-4 text-subtle font-mono text-[12px] pt-0.5">
                {group.title}
              </div>
              <div className="sm:col-span-8 text-muted leading-relaxed">
                {group.skills.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
