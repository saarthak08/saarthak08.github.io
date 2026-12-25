import { profile } from '../data/profile'

export default function Footer() {
  return (
    <footer className="max-w-6xl w-full mx-auto px-6 sm:px-8 lg:px-10 mt-24">
      <div className="border-t border-rule py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-muted">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href={`mailto:${profile.email}`} className="link-underline">
            Email
          </a>
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline"
          >
            GitHub
          </a>
          <a
            href={profile.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline"
          >
            LinkedIn
          </a>
          <a
            href={profile.socials.scholar}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline"
          >
            Scholar
          </a>
          <a
            href={profile.socials.devto}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline"
          >
            DEV.to
          </a>
        </div>

        <p className="text-xs text-subtle">
          © {new Date().getFullYear()} {profile.name}
        </p>
      </div>
    </footer>
  )
}
