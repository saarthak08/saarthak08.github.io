import { Mail } from 'lucide-react'
import { profile } from '../data/profile'
import { DevToIcon, GitHubIcon, LinkedInIcon, ScholarIcon } from './Icons'

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800/80 mt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            {profile.name}{' '}
            <span className="font-mono text-xs text-zinc-500">· {profile.location}</span>
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Built with React, Vite &amp; Tailwind CSS · Hosted on GitHub Pages
          </p>
        </div>

        <div className="flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
          <a
            href={`mailto:${profile.email}`}
            aria-label="Email"
            className="p-2 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="p-2 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <GitHubIcon className="w-4 h-4" />
          </a>
          <a
            href={profile.socials.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="p-2 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <LinkedInIcon className="w-4 h-4" />
          </a>
          <a
            href={profile.socials.scholar}
            target="_blank"
            rel="noreferrer"
            aria-label="Google Scholar"
            className="p-2 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <ScholarIcon className="w-4 h-4" />
          </a>
          <a
            href={profile.socials.devto}
            target="_blank"
            rel="noreferrer"
            aria-label="DEV.to"
            className="p-2 rounded-md hover:bg-zinc-200/70 dark:hover:bg-zinc-800/70 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <DevToIcon className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  )
}
