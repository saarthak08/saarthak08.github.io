import { ArrowUpRight, Smartphone } from 'lucide-react'
import { profile } from '../data/profile'

export default function Publications() {
  return (
    <div className="pt-14 sm:pt-20 space-y-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
          Research &amp; Recognition
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">
          Publications &amp; Awards
        </h1>
      </header>

      <section className="space-y-6">
        {profile.publications.map((pub) => (
          <article
            key={pub.title}
            className="rounded-xl border border-rule bg-surface/60 p-7 sm:p-9"
          >
            <p className="font-mono text-xs text-accent mb-3">
              {pub.venue} · {pub.citation}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-snug">
              {pub.title}
            </h2>
            <p className="mt-3 text-sm text-subtle">{pub.authors}</p>
            <p className="mt-4 text-base leading-relaxed text-muted max-w-3xl">{pub.summary}</p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={pub.scholarUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#2563eb' }}
              >
                Google Scholar
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href={pub.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-page transition-colors"
              >
                Open Web App ↗
              </a>
              {pub.playStoreUrl && (
                <a
                  href={pub.playStoreUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-page transition-colors"
                >
                  <Smartphone className="w-4 h-4 text-accent" />
                  Google Play
                </a>
              )}
              <a
                href={pub.codeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-muted hover:text-ink hover:bg-page transition-colors"
              >
                Source code
              </a>
            </div>
          </article>
        ))}
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-ink mb-6">
          Honors, Awards &amp; Certifications
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {profile.awards.map((award) => (
            <div key={award.title} className="rounded-xl border border-rule bg-surface/60 p-5">
              <h3 className="text-sm font-semibold text-ink">{award.title}</h3>
              <p className="mt-1.5 text-sm text-muted leading-relaxed">{award.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
