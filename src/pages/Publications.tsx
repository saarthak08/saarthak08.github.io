import { useTranslation } from 'react-i18next'
import { ArrowUpRight, Smartphone } from 'lucide-react'
import { profile } from '../data/profile'

export default function Publications() {
  const { t } = useTranslation()

  return (
    <div className="pt-14 sm:pt-20 space-y-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
          {t('publications.eyebrow')}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">
          {t('publications.title')}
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
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold"
              >
                {t('publications.googleScholar')}
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href={pub.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-page transition-colors"
              >
                {t('publications.openWebApp')}
              </a>
              {pub.playStoreUrl && (
                <a
                  href={pub.playStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-page transition-colors"
                >
                  <Smartphone className="w-4 h-4 text-accent" />
                  {t('publications.googlePlay')}
                </a>
              )}
              <a
                href={pub.codeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-rule text-muted hover:text-ink hover:bg-page transition-colors"
              >
                {t('publications.sourceCode')}
              </a>
            </div>
          </article>
        ))}
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-ink mb-6">
          {t('publications.honorsTitle')}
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
