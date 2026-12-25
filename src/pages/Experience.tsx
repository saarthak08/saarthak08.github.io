import { useTranslation } from 'react-i18next'
import { profile } from '../data/profile'

export default function Experience() {
  const { t } = useTranslation()

  return (
    <div className="pt-14 sm:pt-20 space-y-16">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
          {t('experience.eyebrow')}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink">
          {t('experience.title')}
        </h1>
        <p className="mt-3 text-base text-muted max-w-2xl leading-relaxed">
          {t('experience.subtitle')}
        </p>
      </header>

      <section className="border-t border-rule divide-y divide-[var(--rule)]">
        {profile.experience.map((job, idx) => (
          <div
            key={`${job.company}-${job.role}-${idx}`}
            className="py-10 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8"
          >
            <div className="md:col-span-3 space-y-1">
              <div className="font-mono text-xs text-subtle">{job.period}</div>
              <div className="text-sm text-muted">{job.location}</div>
            </div>

            <div className="md:col-span-9">
              <h2 className="font-display text-xl font-semibold text-ink">{job.role}</h2>
              <div className="text-sm font-medium text-accent mt-0.5">{job.company}</div>

              <ul className="mt-4 space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-muted list-disc pl-5">
                {job.points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>

              <p className="mt-5 font-mono text-xs text-subtle leading-relaxed">
                {job.tech.join(' · ')}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-ink mb-6">
          {t('experience.internships')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {profile.internships.map((intern) => (
            <div key={intern.company} className="rounded-xl border border-rule bg-surface/60 p-6">
              <div className="font-mono text-xs text-subtle">{intern.period}</div>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-ink">
                {intern.company}
              </h3>
              <p className="text-xs font-medium text-accent mt-0.5">{intern.role}</p>
              <p className="mt-3 text-sm text-muted leading-relaxed">{intern.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-rule pt-12">
        <div className="rounded-xl border border-rule bg-surface/60 p-6">
          <h2 className="font-display text-xl font-bold text-ink mb-3">
            {t('experience.education')}
          </h2>
          <p className="text-base font-medium text-ink">{profile.education.degree}</p>
          <p className="text-sm text-muted mt-1">{profile.education.institution}</p>
          <p className="font-mono text-xs text-subtle mt-2">{profile.education.period}</p>
        </div>

        <div className="rounded-xl border border-rule bg-surface/60 p-6">
          <h2 className="font-display text-xl font-bold text-ink mb-3">{t('experience.honors')}</h2>
          <ul className="space-y-2 text-sm text-muted list-disc pl-5">
            {profile.awards.map((award) => (
              <li key={award.title}>{award.title}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
