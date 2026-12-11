import { useEffect, useRef, useState } from 'react'
import type { Design, Upload } from './design'
import { buildStyles, googleFamilies, reactFrame } from './build'
import { googleCss } from './fonts'

export type Device = 'phone' | 'desktop'

// Text, fonts, colors and HTML render right here, inside a shadow root so your CSS cannot touch the editor.
function LivePage({ design, uploads }: { design: Design; uploads: Upload[] }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = host.current!.shadowRoot ?? host.current!.attachShadow({ mode: 'open' })
    // Fonts load as <link> tags: an @import here would hold back every other rule while Google responds.
    const style = document.createElement('style')
    style.textContent = buildStyles(design, uploads, (u) => u.url, ':host').split('\n').filter((l) => !l.startsWith('@import')).join('\n')
    const links = googleFamilies(design, uploads).map((f) => Object.assign(document.createElement('link'), { rel: 'stylesheet', href: googleCss(f) }))
    const main = document.createElement('main')
    for (const [key, tag] of [['heading', 'h1'], ['sub', 'h2'], ['body', 'p']] as const) {
      const el = document.createElement(tag)
      el.className = `t-${key}`
      el.textContent = design.texts[key]
      main.append(el)
    }
    const html = document.createElement('div')
    html.innerHTML = design.html
    main.append(html)
    root.replaceChildren(...links, style, main)
  }, [design, uploads])
  return <div ref={host} />
}

// Shows a calm line when the React code breaks. The last working preview stays on screen.
function ErrorNote({ message }: { message: string }) {
  if (!message) return null
  return (
    <p role="alert" className="absolute bottom-4 left-4 right-4 bg-black p-3 text-sm text-[#fff4d6]">
      The React component will not run yet. Check its code. <span className="text-[#ffd23f]">{message.split('\n')[0]}</span>
    </p>
  )
}

export function Preview({
  design,
  uploads,
  device,
  onDevice,
  onDownload,
}: {
  design: Design
  uploads: Upload[]
  device: Device
  onDevice: (d: Device) => void
  onDownload: () => void
}) {
  const [menu, setMenu] = useState(false)
  const [runtimeError, setRuntimeError] = useState('')
  const lastGood = useRef('')
  let compileError = ''
  if (design.react.trim() !== '') {
    try {
      lastGood.current = reactFrame(design, uploads)
    } catch (e) {
      compileError = e instanceof Error ? e.message : String(e)
    }
  }
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (typeof e.data?.webverseError === 'string') setRuntimeError(e.data.webverseError)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])
  useEffect(() => setRuntimeError(''), [lastGood.current])
  return (
    <div className="flex h-full min-h-[70vh] flex-col">
      <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2 text-sm">
        <div className="flex gap-4">
          {(['phone', 'desktop'] as Device[]).map((d) => (
            <button key={d} type="button" aria-pressed={device === d} onClick={() => onDevice(d)} className={device === d ? 'text-[var(--accent)]' : 'text-[var(--ink-soft)]'}>
              {d === 'phone' ? 'Smartphone' : 'Desktop'}
            </button>
          ))}
        </div>
        <div className="relative">
          <button type="button" aria-label="More options" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="px-2 text-lg leading-none text-[var(--ink-soft)] hover:text-[var(--text)]">
            ⋯
          </button>
          {menu && (
            <div className="absolute right-0 top-full z-20 mt-1 border border-[var(--line)] bg-[var(--panel)] p-2 text-sm">
              <button type="button" onClick={() => { setMenu(false); onDownload() }} className="block whitespace-nowrap px-2 py-1 hover:text-[var(--accent)]">
                Download project
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 justify-center overflow-auto bg-[var(--panel)] p-6">
        <div className="flex min-h-[60vh] w-full flex-col overflow-hidden border border-[var(--line)] transition-[max-width] duration-500" style={{ maxWidth: device === 'phone' ? 390 : '100%' }}>
          <LivePage design={design} uploads={uploads} />
          {design.react.trim() !== '' && (
            <div className="relative h-[420px] shrink-0 border-t border-black">
              <iframe title="React preview" srcDoc={lastGood.current} sandbox="allow-scripts" className="h-full w-full border-0" />
              <ErrorNote message={compileError || runtimeError} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
