import { useEffect, useId, useState } from 'react'
import { LoadingState } from './Loader'

interface MermaidDiagramProps {
  chart: string
}

export default function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const rawId = useId()
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [svg, setSvg] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    const isDark = document.documentElement.classList.contains('dark')

    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: isDark ? 'dark' : 'default',
        })
        const { svg: rendered } = await mermaid.render(diagramId, chart.trim())
        if (active) {
          setSvg(rendered)
          setFailed(false)
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true)
        }
      })

    return () => {
      active = false
    }
  }, [chart, diagramId])

  if (failed) {
    return (
      <pre className="rounded-lg border border-rule bg-surface p-4 overflow-x-auto text-xs font-mono text-ink">
        <code>{chart}</code>
      </pre>
    )
  }

  if (!svg) {
    return <LoadingState label="Rendering diagram..." className="py-4" />
  }

  return (
    <div
      className="rounded-lg border border-rule bg-surface/50 p-4 overflow-x-auto flex justify-center"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
