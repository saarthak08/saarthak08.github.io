import { profile } from '../data/profile'

export default function Experience() {
  return (
    <div className="pt-14 sm:pt-20 space-y-16">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-3">Career</p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-ink">Experience</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-muted max-w-xl">
          Five-plus years building distributed backend systems, fintech infrastructure, and
          full-stack products across wealth tech and payments.
        </p>
      </header>

      <section className="border-t border-rule divide-y divide-[var(--rule)]">
        {profile.experience.map((job, idx) => (
          <div
            key={`${job.company}-${job.role}-${idx}`}
            className="py-8 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-8"
          >
            <div className="sm:col-span-4 space-y-1">
              <div className="font-mono text-[12px] text-subtle">{job.period}</div>
              <div className="text-[13px] text-muted">{job.location}</div>
            </div>

            <div className="sm:col-span-8">
              <h2 className="text-[17px] font-medium text-ink">{job.role}</h2>
              <div className="text-[14px] text-accent mt-0.5">{job.company}</div>

              <ul className="mt-4 space-y-2.5 text-[14px] leading-[1.65] text-muted list-disc pl-4">
                {job.points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>

              <p className="mt-4 font-mono text-[11px] text-subtle leading-relaxed">
                {job.tech.join(' · ')}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-4">
          Internships
        </h2>
        <div className="border-t border-rule divide-y divide-[var(--rule)]">
          {profile.internships.map((intern) => (
            <div
              key={intern.company}
              className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-8"
            >
              <div className="sm:col-span-4 font-mono text-[12px] text-subtle">{intern.period}</div>
              <div className="sm:col-span-8">
                <div className="text-[15px] font-medium text-ink">
                  {intern.role} <span className="font-normal text-muted">· {intern.company}</span>
                </div>
                <p className="mt-1.5 text-[14px] text-muted leading-relaxed">{intern.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-10 border-t border-rule pt-10">
        <div>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-3">
            Education
          </h2>
          <p className="text-[15px] font-medium text-ink">{profile.education.degree}</p>
          <p className="text-[14px] text-muted mt-1">{profile.education.institution}</p>
          <p className="font-mono text-[12px] text-subtle mt-2">{profile.education.period}</p>
        </div>

        <div>
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-3">
            Honors &amp; Certifications
          </h2>
          <ul className="space-y-2 text-[14px] text-muted">
            {profile.awards.map((award) => (
              <li key={award.title}>{award.title}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
