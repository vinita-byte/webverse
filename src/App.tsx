import { useEffect, useState, type ReactNode } from 'react'
import { type Design, type Upload, loadDesign, saveDesign } from './design'
import { Editor } from './Editor'
import { Preview, type Device } from './Preview'
import { downloadProject } from './build'
import { CookieNotice, getConsent } from './Cookie'

export const CONTACT = 'tech.alphachain@gmail.com'

export function Footer({ onCookieSettings, children }: { onCookieSettings: () => void; children?: ReactNode }) {
  return (
    <footer className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3 text-xs text-[var(--ink-soft)]">
      <a href="/terms" className="hover:text-[var(--text)]">Terms</a>
      <a href="/privacy" className="hover:text-[var(--text)]">Privacy</a>
      <button type="button" onClick={onCookieSettings} className="hover:text-[var(--text)]">Cookie settings</button>
      <a href={`mailto:${CONTACT}`} className="hover:text-[var(--text)]">{CONTACT}</a>
      {children}
    </footer>
  )
}

export default function App() {
  const [design, setDesign] = useState<Design>(loadDesign)
  const [uploads, setUploads] = useState<Upload[]>([])
  const [mode, setMode] = useState<'light' | 'dark'>(() => (localStorage.getItem('webverse.mode') === 'light' ? 'light' : 'dark'))
  const [device, setDevice] = useState<Device>('laptop')
  const [showCookies, setShowCookies] = useState(getConsent() === null)

  useEffect(() => saveDesign(design), [design])
  useEffect(() => localStorage.setItem('webverse.mode', mode), [mode])

  const update = (next: Partial<Design>) => setDesign((d) => ({ ...d, ...next }))
  const addUpload = (u: Upload) => setUploads((list) => [...list.filter((x) => x.family !== u.family), u])

  return (
    <div data-mode={mode} className="flex min-h-screen flex-col bg-[var(--ink)] text-[var(--text)]">
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(340px,440px)_1fr]">
        <div className="flex flex-col">
          <header className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
            <span className="font-serif text-2xl text-[var(--accent)]">Webverse</span>
            <div className="flex gap-3 text-sm">
              {(['light', 'dark'] as const).map((m) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={mode === m ? 'text-[var(--accent)]' : 'text-[var(--ink-soft)]'}>
                  {m === 'light' ? 'Light' : 'Dark'}
                </button>
              ))}
            </div>
          </header>
          <div className="flex-1 overflow-y-auto px-5 py-6">
            <Editor design={design} update={update} uploads={uploads} addUpload={addUpload} />
          </div>
        </div>

        <div className="border-t border-[var(--line)] lg:sticky lg:top-0 lg:h-screen lg:border-l lg:border-t-0">
          <Preview design={design} uploads={uploads} device={device} onDevice={setDevice} onDownload={() => downloadProject(design, uploads)} />
        </div>
      </div>

      <Footer onCookieSettings={() => setShowCookies(true)} />
      <CookieNotice open={showCookies} onClose={() => setShowCookies(false)} />
    </div>
  )
}
