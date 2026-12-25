import { Award, Briefcase, GraduationCap, MapPin } from 'lucide-react'
import { profile } from '../data/profile'

export default function Experience() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="mb-10">
        <p className="font-mono text-xs uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-2">
          Career
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Experience
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400 max-w-2xl">
          5+ years building distributed backend systems, fintech infrastructure, and full-stack
          products across wealth tech and payments.
        </p>
      </div>

      {/* Full-time Timeline */}
      <div className="relative border-l border-zinc-200 dark:border-zinc-800 ml-3 space-y-10">
        {profile.experience.map((job, idx) => (
          <div key={`${job.company}-${job.role}-${idx}`} className="relative pl-8">
            <span
              className={`absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 ${
                job.current
                  ? 'bg-emerald-500 border-emerald-200 dark:border-emerald-900'
                  : 'bg-zinc-300 dark:bg-zinc-700 border-zinc-50 dark:border-zinc-950'
              }`}
            />

            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {job.role}
                  </h2>
                  <div className="text-sm font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {job.company}
                  </div>
                </div>
                <div className="sm:text-right text-xs font-mono text-zinc-500 dark:text-zinc-400 space-y-1">
                  <div>{job.period}</div>
                  <div className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {job.location}
                  </div>
                </div>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed list-disc pl-5 marker:text-emerald-500">
                {job.points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {job.tech.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/70"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Internships */}
      <section className="mt-14">
        <div className="flex items-center gap-2 mb-5">
          <Briefcase className="w-4 h-4 text-emerald-500" />
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Internships</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {profile.internships.map((intern) => (
            <div
              key={intern.company}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-5"
            >
              <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                {intern.period}
              </div>
              <h3 className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
                {intern.company}
              </h3>
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">
                {intern.role}
              </p>
              <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {intern.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Education & Awards */}
      <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6">
          <div className="flex items-center gap-2 mb-4">
            <GraduationCap className="w-4 h-4 text-emerald-500" />
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Education</h2>
          </div>
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
            {profile.education.degree}
          </h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1">
            {profile.education.institution}
          </p>
          <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-2">
            {profile.education.period}
          </p>
        </section>

        <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-emerald-500" />
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Honors &amp; Certifications
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-300">
            {profile.awards.map((award) => (
              <li key={award.title} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>
                  <strong className="text-zinc-800 dark:text-zinc-100 font-medium">
                    {award.title}
                  </strong>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
