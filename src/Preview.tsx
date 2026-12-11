import { useEffect, useRef, useState } from 'react'
import type { Design, Upload } from './design'
import { buildStyles, googleFamilies, reactFrame } from './build'
import { googleCss } from './fonts'

export type Device = 'phone' | 'laptop'

// Real screen sizes in CSS pixels. The frame is scaled to fit the panel, so what you see is the real size.
const SCREENS: Record<Device, { w: number; h: number; bezel: number; base: number }> = {
  phone: { w: 390, h: 844, bezel: 14, base: 0 },
  laptop: { w: 1280, h: 800, bezel: 18, base: 26 },
}

// Text, fonts, colors and HTML render right here, inside a shadow root so your CSS cannot touch the editor.
function LivePage({ design, uploads }: { design: Design; uploads: Upload[] }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = host.current!.shadowRoot ?? host.current!.attachShadow({ mode: 'open' })
    // Fonts load as <link> tags: an @import here would hold back every other rule while Google responds.
    const style = document.createElement('style')
    style.textContent = buildStyles(design, uploads, (u) => u.url, ':host').split('\n').filter((l) => !l.startsWith('@import')).join('\n') + ':host { min-height: 0; }'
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
  const stage = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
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
  useEffect(() => {
    const el = stage.current!
    const fit = () => {
      const { w, h, bezel, base } = SCREENS[device]
      const fw = w + bezel * 2 + 48
      const fh = h + bezel * 2 + base + 48
      setScale(Math.min(1, (el.clientWidth) / fw, (el.clientHeight) / fh))
    }
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    fit()
    return () => ro.disconnect()
  }, [device])
  const { w, h, bezel, base } = SCREENS[device]
  const frameW = w + bezel * 2
  const frameH = h + bezel * 2 + base
  const phone = device === 'phone'
  return (
    <div className="flex h-full min-h-[70vh] flex-col lg:min-h-0">
      <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2 text-sm">
        <div className="flex gap-4">
          {(['phone', 'laptop'] as Device[]).map((d) => (
            <button key={d} type="button" aria-pressed={device === d} onClick={() => onDevice(d)} className={device === d ? 'text-[var(--accent)]' : 'text-[var(--ink-soft)]'}>
              {d === 'phone' ? 'Smartphone' : 'Laptop'}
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

      <div ref={stage} className="flex flex-1 items-center justify-center overflow-hidden bg-[var(--panel)]">
        <div style={{ width: frameW * scale, height: frameH * scale }} className="relative shrink-0">
          <div
            style={{ width: frameW, height: frameH, transform: `scale(${scale})`, transformOrigin: 'top left' }}
            className={`absolute left-0 top-0 bg-[#0b0b0c] shadow-none ${phone ? 'rounded-[52px]' : 'rounded-t-[18px]'}`}
          >
            <div
              style={{ margin: bezel, width: w, height: h }}
              className={`overflow-y-auto bg-white text-black ${phone ? 'rounded-[40px]' : 'rounded-[6px]'}`}
            >
              <LivePage design={design} uploads={uploads} />
              {design.react.trim() !== '' && (
                <div className="relative min-h-[420px] flex-1 border-t border-black">
                  <iframe title="React preview" srcDoc={lastGood.current} sandbox="allow-scripts" className="h-full w-full border-0" style={{ height: 420 }} />
                  <ErrorNote message={compileError || runtimeError} />
                </div>
              )}
            </div>
          </div>
          {!phone && (
            <div
              style={{ width: frameW * scale * 1.12, height: base * scale, left: -(frameW * scale * 0.06) }}
              className="absolute bottom-0 rounded-b-[10px] bg-[#1c1c1f]"
            />
          )}
        </div>
      </div>
    </div>
  )
}
