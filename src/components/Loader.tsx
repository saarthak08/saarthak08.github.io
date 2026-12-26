import { Loader2 } from 'lucide-react'

interface SpinnerProps {
  className?: string
  label?: string
}

export function Spinner({ className = 'w-4 h-4', label }: SpinnerProps) {
  return (
    <Loader2
      className={`animate-spin shrink-0 ${className}`}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    />
  )
}

interface LoadingStateProps {
  label?: string
  className?: string
  fullPage?: boolean
}

export function LoadingState({
  label = 'Loading...',
  className = 'py-8',
  fullPage = false,
}: LoadingStateProps) {
  if (fullPage) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-[55vh] w-full flex flex-col items-center justify-center gap-3 text-sm font-mono text-muted"
      >
        <Spinner className="w-6 h-6 text-accent" />
        <span>{label}</span>
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center gap-2.5 text-sm text-muted ${className}`}
    >
      <Spinner className="w-4 h-4 text-accent" />
      <span>{label}</span>
    </div>
  )
}
