import { useRef, useState, type FormEvent } from 'react'
import { Terminal } from 'lucide-react'
import { profile } from '../data/profile'
import { navigateTo } from '../lib/router'

interface HistoryLine {
  id: number
  cmd: string
  output: string[]
}

const QUICK_COMMANDS = ['help', 'whoami', 'skills', 'projects', 'posts', 'guestbook']

const INITIAL_HISTORY: HistoryLine[] = [
  {
    id: 0,
    cmd: 'whoami',
    output: [
      `${profile.name} — ${profile.role} @ ${profile.company}`,
      `${profile.location} · Java, Temporal, Kafka, PostgreSQL, AWS`,
      'Type "help" for commands or click a shortcut below.',
    ],
  },
]

export default function MiniTerminal() {
  const [history, setHistory] = useState<HistoryLine[]>(INITIAL_HISTORY)
  const [input, setInput] = useState('')
  const nextId = useRef(1)
  const scrollRef = useRef<HTMLDivElement>(null)

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    if (!cmd) return

    if (cmd === 'clear') {
      setHistory([])
      setInput('')
      return
    }

    let output: string[]

    switch (cmd) {
      case 'help':
        output = [
          'whoami      — Quick profile summary',
          'skills      — Core backend & cloud stack',
          'experience  — Career timeline (or opens /experience)',
          'projects    — Navigate to /projects',
          'posts       — Navigate to /posts',
          'guestbook   — Navigate to /guestbook',
          'social      — GitHub, LinkedIn, Scholar, DEV.to',
          'contact     — Copy email address',
          'clear       — Clear terminal output',
        ]
        break
      case 'whoami':
        output = [
          `${profile.name} (${profile.handle})`,
          `${profile.role} @ ${profile.company} · ${profile.location}`,
          '5+ yrs building distributed fintech & workflow systems.',
        ]
        break
      case 'skills':
        output = profile.skillGroups.map((g) => `${g.title}: ${g.skills.slice(0, 6).join(', ')}`)
        break
      case 'experience':
        output = profile.experience.map((e) => `• ${e.role} @ ${e.company} (${e.period})`)
        navigateTo('/experience')
        break
      case 'projects':
        output = ['→ Opening /projects ...']
        navigateTo('/projects')
        break
      case 'posts':
      case 'blog':
        output = ['→ Opening /posts ...']
        navigateTo('/posts')
        break
      case 'guestbook':
        output = ['→ Opening /guestbook ...']
        navigateTo('/guestbook')
        break
      case 'research':
      case 'publications':
        output = ['→ Opening /publications ...']
        navigateTo('/publications')
        break
      case 'social':
        output = [
          `github   → ${profile.socials.github}`,
          `linkedin → ${profile.socials.linkedin}`,
          `scholar  → ${profile.socials.scholar}`,
          `dev.to   → ${profile.socials.devto}`,
        ]
        break
      case 'contact':
        navigator.clipboard?.writeText(profile.email).catch(() => {})
        output = [`email → ${profile.email} (copied to clipboard)`]
        break
      default:
        output = [`command not found: ${cmd}. Try "help".`]
    }

    const entry: HistoryLine = { id: nextId.current++, cmd, output }
    setHistory((prev) => [...prev.slice(-5), entry])
    setInput('')
    window.setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight
      }
    }, 0)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    runCommand(input)
  }

  return (
    <section
      aria-label="Interactive developer terminal"
      className="no-print rounded-lg border border-rule bg-surface/80 overflow-hidden shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-rule bg-page/70">
        <div className="flex items-center gap-2 font-mono text-xs text-muted">
          <span className="flex items-center gap-1.5 mr-1" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </span>
          <Terminal className="w-3.5 h-3.5 text-accent" />
          <span>saarthak08@portfolio:~</span>
        </div>
        <div className="hidden sm:flex items-center gap-1.5">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="px-2 py-0.5 rounded border border-rule font-mono text-[11px] text-subtle hover:text-accent hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="p-4 font-mono text-xs sm:text-[13px] leading-relaxed space-y-3 max-h-56 overflow-y-auto"
      >
        {history.map((line) => (
          <div key={line.id} className="space-y-1">
            <div className="flex items-center gap-2 text-ink">
              <span className="text-emerald-500 select-none">$</span>
              <span>{line.cmd}</span>
            </div>
            <div className="pl-4 space-y-0.5 text-muted">
              {line.output.map((out, idx) => (
                <div key={idx} className="break-words">
                  {out}
                </div>
              ))}
            </div>
          </div>
        ))}

        <form onSubmit={handleSubmit} className="flex items-center gap-2 text-ink">
          <span className="text-emerald-500 select-none">$</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type a command (e.g. help, skills, projects)..."
            aria-label="Terminal command input"
            autoComplete="off"
            spellCheck={false}
            className="flex-1 bg-transparent text-ink placeholder:text-subtle focus:outline-none"
          />
        </form>
      </div>
    </section>
  )
}
