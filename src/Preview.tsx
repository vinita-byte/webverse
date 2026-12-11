import { useEffect, useState, type CSSProperties } from 'react'
import { SandpackPreview, SandpackProvider, useSandpack } from '@codesandbox/sandpack-react'
import type { Design } from './design'

// Builds the files the preview runs: one theme stylesheet, then each component in order.
function sandboxFiles(design: Design): Record<string, string> {
  const { colors, headingFont, bodyFont, baseSize } = design
  const theme = `:root { --background: ${colors.background}; --text: ${colors.text}; --accent: ${colors.accent}; }
body { margin: 0; padding: 24px; background: var(--background); color: var(--text); font: ${baseSize}px "${bodyFont}", system-ui, sans-serif; }
h1, h2, h3 { font-family: "${headingFont}", Georgia, serif; }`
  const css = [theme, ...design.components.map((c) => c.css)].join('\n')
  const imports = design.components.map((_, i) => `import C${i} from './c${i}'`).join('\n')
  const body = design.components
    .map((c, i) => `<div dangerouslySetInnerHTML={{ __html: ${JSON.stringify(c.html)} }} /><C${i} />`)
    .join('\n')
  const files: Record<string, string> = {
    '/styles.css': css,
    '/App.tsx': `import './styles.css'\n${imports}\nexport default function App() {\n  return (<>${body}</>)\n}\n`,
  }
  design.components.forEach((c, i) => (files[`/c${i}.tsx`] = c.react))
  return files
}

// Shows a calm line when the pasted code breaks. The last working preview stays on screen.
function ErrorNote() {
  const { sandpack } = useSandpack()
  const error = sandpack.error
  if (!error) return null
  const line = error.message.split('\n')[0]
  return (
    <p role="alert" className="absolute bottom-4 left-4 right-4 border border-[var(--line)] bg-[var(--ink)] p-4 text-sm text-[var(--text)]">
      One component will not run yet. Check its React code. <span className="text-[var(--ink-soft)]">{line}</span>
    </p>
  )
}

function LivePreview({ design }: { design: Design }) {
  return (
    <div className="relative h-full min-h-[60vh] w-full">
      <SandpackProvider template="react" files={sandboxFiles(design)} options={{ externalResources: [] }}>
        <SandpackPreview showOpenInCodeSandbox={false} showRefreshButton={false} showNavigator={false} style={{ height: '100%' }} />
        <ErrorNote />
      </SandpackProvider>
    </div>
  )
}

// The hero of the screen. Everything here is driven by the design, so each choice shows up at once.
// Sparse dots on the ink: the grain field the design resolves out of.
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14'><circle cx='3' cy='4' r='0.7' fill='%23ece8df' fill-opacity='0.35'/><circle cx='10' cy='11' r='0.5' fill='%23ece8df' fill-opacity='0.25'/></svg>")`

interface PreviewProps {
  design: Design
  width?: number
  resolve: number // bumped by the app to replay the grain resolve
  slow: boolean // the Reveal takes longer
  quiet: boolean // quiet mode skips the Reveal's slow resolve
  motion: boolean
}

// The hero of the screen. Everything here is driven by the design, so each choice shows up at once.
export function Preview({ design, width, resolve, slow, quiet, motion }: PreviewProps) {
  const [grain, setGrain] = useState(false)
  const duration = slow ? (quiet ? 0 : 2400) : 900

  useEffect(() => {
    if (!motion || duration === 0 || resolve === 0) return
    setGrain(true)
    const t = setTimeout(() => setGrain(false), duration)
    return () => clearTimeout(t)
  }, [resolve])

  const body = design.components.length > 0 ? <LivePreview design={design} /> : <Hero design={design} />
  // With a width, the design sits in a hairline frame at that size, so you can see it at each device.
  return (
    <div className="relative flex h-full items-center justify-center p-10">
      <div style={{ width: width ? `min(100%, ${width}px)` : '100%' }} className={width ? 'border border-[var(--line)]' : ''}>
        {body}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          backgroundColor: design.colors.background,
          backgroundImage: GRAIN,
          opacity: grain ? 1 : 0,
          transition: `opacity ${duration}ms ease-out`,
        }}
      />
    </div>
  )
}

function Hero({ design }: { design: Design }) {
  const style = {
    background: design.colors.background,
    color: design.colors.text,
    '--accent': design.colors.accent,
    '--heading': `"${design.headingFont}", Georgia, serif`,
    '--body': `"${design.bodyFont}", system-ui, sans-serif`,
    '--base': `${design.baseSize}px`,
    '--scale': design.scale,
  } as CSSProperties

  return (
    <article style={style} className="aspect-[16/10] w-full overflow-hidden p-16 transition-colors duration-700">
        <p style={{ fontFamily: 'var(--body)', fontSize: 'calc(var(--base) * 0.75)', color: 'var(--accent)' }} className="tracking-[0.2em] uppercase">
          {design.name || 'Untitled'}
        </p>
        <h1
          style={{
            fontFamily: 'var(--heading)',
            fontSize: `calc(var(--base) * var(--scale) * var(--scale) * var(--scale) * 1.6)`,
            lineHeight: 1.05,
          }}
          className="mt-6"
        >
          A quiet place to begin.
        </h1>
        <p style={{ fontFamily: 'var(--body)', fontSize: 'var(--base)', lineHeight: 1.7 }} className="mt-8 max-w-xl opacity-80">
          Every choice you make shows up here as you make it.
        </p>
        <span style={{ fontFamily: 'var(--body)', borderColor: 'var(--accent)', fontSize: 'var(--base)' }} className="mt-10 inline-block border-b pb-1">
          Start
        </span>
    </article>
  )
}
