import { useState } from 'react'
import { Check, Copy, Mail, Send } from 'lucide-react'
import { profile } from '../data/profile'
import { isFirebaseConfigured } from '../lib/firebase'
import { submitContactMessage } from '../lib/firebaseService'

export default function ContactSection() {
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    setErrorMsg('')
    try {
      await submitContactMessage(form)
      setStatus('sent')
      setForm({ name: '', email: '', message: '' })
    } catch (err) {
      setStatus('error')
      setErrorMsg(err.message || 'Could not send message. Please email me directly.')
    }
  }

  return (
    <section id="contact" className="border-t border-rule pt-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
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
      </div>

      {isFirebaseConfigured && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-rule bg-surface/60 p-6 sm:p-8 space-y-4 max-w-2xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted">Name</span>
              <input
                type="text"
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
                className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink placeholder:text-subtle focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-muted">Email</span>
              <input
                type="email"
                required
                maxLength={160}
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink placeholder:text-subtle focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">Message</span>
            <textarea
              required
              rows={4}
              maxLength={2000}
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="What would you like to talk about?"
              className="w-full rounded-lg border border-rule bg-page px-3.5 py-2 text-sm text-ink placeholder:text-subtle focus:outline-none focus:border-[var(--accent)] resize-y"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={status === 'sending'}
              className="btn-primary inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {status === 'sending' ? 'Sending...' : 'Send message'}
            </button>

            {status === 'sent' && (
              <span className="text-sm text-accent font-medium">
                Message sent — thanks for reaching out!
              </span>
            )}
            {status === 'error' && <span className="text-sm text-red-500">{errorMsg}</span>}
          </div>
        </form>
      )}
    </section>
  )
}
