import { Award, ExternalLink, FileText } from 'lucide-react'
import { profile } from '../data/profile'
import { GitHubIcon, ScholarIcon } from '../components/Icons'

export default function Publications() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="mb-10">
        <p className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
          Research &amp; Recognition
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Publications &amp; Awards
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400 max-w-2xl">
          Peer-reviewed research, hackathon wins, and engineering recognitions.
        </p>
      </div>

      {/* Publications */}
      <div className="space-y-6">
        {profile.publications.map((pub) => (
          <article
            key={pub.title}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 sm:p-8"
          >
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 mb-3">
              <FileText className="w-3 h-3" />
              {pub.venue} · {pub.citation}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50 leading-snug">
              {pub.title}
            </h2>

            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{pub.authors}</p>

            <p className="mt-4 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {pub.summary}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={pub.scholarUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
              >
                <ScholarIcon className="w-4 h-4" />
                Google Scholar
              </a>
              <a
                href={pub.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:border-emerald-500/50 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Try Q-slope Calculator
              </a>
              <a
                href={pub.codeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:border-emerald-500/50 transition-colors"
              >
                <GitHubIcon className="w-4 h-4" />
                Source Code
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Awards */}
      <section className="mt-14">
        <div className="flex items-center gap-2 mb-5">
          <Award className="w-5 h-5 text-emerald-500" />
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Honors, Awards &amp; Certifications
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {profile.awards.map((award) => (
            <div
              key={award.title}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-5"
            >
              <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                {award.title}
              </h3>
              <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {award.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
