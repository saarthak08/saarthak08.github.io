import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Star,
} from 'lucide-react'
import { profile } from '../data/profile'
import { posts } from '../data/posts'
import { DevToIcon, GitHubIcon, LinkedInIcon, ScholarIcon } from '../components/Icons'

export default function Home() {
  const featuredProjects = profile.projects.filter((p) => p.featured).slice(0, 4)
  const latestPost = posts[0]
  const paper = profile.publications[0]

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80 bg-grid-pattern">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-zinc-50 dark:to-zinc-950" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="flex flex-col-reverse sm:flex-row items-start sm:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 mb-5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                {profile.role} @ {profile.company}
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                {profile.name}
              </h1>

              <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {profile.tagline}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-500" />
                  {profile.location}
                </span>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  <Mail className="w-4 h-4 text-emerald-500" />
                  {profile.email}
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#/projects"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/20 transition-colors"
                >
                  View Projects
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#/blog"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-zinc-300 dark:border-zinc-700 bg-white/70 dark:bg-zinc-900/70 text-zinc-800 dark:text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  Read Blog
                </a>
                <a
                  href={profile.resumeUrl}
                  download="Saarthak_Gupta_Resume.pdf"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Resume PDF
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-2">
                {[
                  { label: 'GitHub', href: profile.socials.github, Icon: GitHubIcon },
                  { label: 'LinkedIn', href: profile.socials.linkedin, Icon: LinkedInIcon },
                  { label: 'Scholar', href: profile.socials.scholar, Icon: ScholarIcon },
                  { label: 'DEV.to', href: profile.socials.devto, Icon: DevToIcon },
                ].map((social) => {
                  const { label, href, Icon } = social
                  return (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 bg-zinc-200/50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </a>
                  )
                })}
              </div>
            </div>

            <div className="shrink-0">
              <div className="relative">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-emerald-500/40 to-cyan-500/20 blur-md opacity-70" />
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="relative w-28 h-28 sm:w-40 sm:h-40 rounded-2xl object-cover border border-zinc-300 dark:border-zinc-700 bg-zinc-900"
                />
              </div>
            </div>
          </div>

          {/* Metrics */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {profile.highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800/90 bg-white/80 dark:bg-zinc-900/60 backdrop-blur-sm p-4"
              >
                <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                  {item.value}
                </div>
                <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 mt-1">
                  {item.label}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About & Skills */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <h2 className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
              About
            </h2>
            <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Engineering reliable systems end-to-end
            </h3>
            <div className="mt-4 space-y-4 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {profile.bio.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
            <a
              href="#/experience"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              See full experience timeline
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {profile.skillGroups.map((group) => (
              <div
                key={group.title}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-5"
              >
                <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                  {group.title}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-700/70"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
              Selected Work
            </h2>
            <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Featured Projects
            </h3>
          </div>
          <a
            href="#/projects"
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            All projects
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredProjects.map((project) => (
            <article
              key={project.name}
              className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-5 flex flex-col justify-between hover:border-emerald-500/50 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {project.title}
                  </h4>
                  {project.stars > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                      {project.stars}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {project.description}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.tech.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-3 shrink-0 text-xs font-medium">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    Code
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  {project.demo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Live
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Writing & Research Preview */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 grid grid-cols-1 md:grid-cols-2 gap-4">
        <a
          href="#/blog"
          className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 hover:border-emerald-500/50 transition-colors flex flex-col justify-between"
        >
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Latest from Blog
            </span>
            <h3 className="mt-2 text-lg font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              {latestPost.title}
            </h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {latestPost.excerpt}
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
            Read article
            <ArrowRight className="w-4 h-4" />
          </span>
        </a>

        <a
          href="#/publications"
          className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 hover:border-emerald-500/50 transition-colors flex flex-col justify-between"
        >
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Published Research · 2025
            </span>
            <h3 className="mt-2 text-lg font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              {paper.title}
            </h3>
            <p className="mt-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
              {paper.venue} · {paper.citation}
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-emerald-600 dark:text-emerald-400">
            View research &amp; awards
            <ArrowRight className="w-4 h-4" />
          </span>
        </a>
      </section>
    </div>
  )
}
