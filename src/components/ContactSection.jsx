import { useState } from 'react'
import { Check, Copy, Mail } from 'lucide-react'
import { profile } from '../data/profile'

export default function ContactSection() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback: open mail client if clipboard API is unavailable
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <section
      id="contact"
      className="border-t border-rule pt-14 flex flex-col md:flex-row md:items-center justify-between gap-8"
    >
      <div className="max-w-xl">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent font-medium mb-2">
          Contact
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">Get in touch</h2>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Always happy to chat about backend engineering, distributed systems, or interesting
          collaborations.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <a
          href={`mailto:${profile.email}`}
          className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
        >
          <Mail className="w-4 h-4" />
          Email me
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-rule text-ink hover:bg-surface transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-accent" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy email
            </>
          )}
        </button>
      </div>
    </section>
  )
}
