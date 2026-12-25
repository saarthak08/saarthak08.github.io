import { ArrowUpRight } from 'lucide-react'
import { profile } from '../data/profile'

export default function Publications() {
  return (
    <div className="pt-14 sm:pt-20 space-y-16">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-3">
          Research &amp; Recognition
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-ink">
          Publications &amp; Awards
        </h1>
      </header>

      <section className="border-t border-rule divide-y divide-[var(--rule)]">
        {profile.publications.map((pub) => (
          <article key={pub.title} className="py-8">
            <p className="font-mono text-[11px] text-subtle mb-3">
              {pub.venue} · {pub.citation}
            </p>
            <h2 className="font-serif-display text-3xl leading-[1.15] text-ink">{pub.title}</h2>
            <p className="mt-3 text-[13px] text-muted">{pub.authors}</p>
            <p className="mt-4 text-[15px] leading-[1.7] text-muted">{pub.summary}</p>

            <div className="mt-6 flex flex-wrap gap-5 text-[14px]">
              <a
                href={pub.scholarUrl}
                target="_blank"
                rel="noreferrer"
                className="link-underline text-accent font-medium inline-flex items-center gap-0.5"
              >
                Google Scholar
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={pub.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="link-underline text-ink inline-flex items-center gap-0.5"
              >
                Try Q-slope Calculator
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={pub.codeUrl}
                target="_blank"
                rel="noreferrer"
                className="link-underline text-muted inline-flex items-center gap-0.5"
              >
                Source code
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </section>

      <section>
        <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-4">
          Honors, Awards &amp; Certifications
        </h2>
        <div className="border-t border-rule divide-y divide-[var(--rule)]">
          {profile.awards.map((award) => (
            <div
              key={award.title}
              className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-6"
            >
              <span className="text-[15px] font-medium text-ink">{award.title}</span>
              <span className="text-[13px] text-muted">{award.detail}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
