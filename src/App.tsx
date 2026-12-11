import { useEffect, useRef, useState, type ReactNode } from 'react'
import { type Design, loadDesign, loadProjects, saveDesign, starterDesign } from './design'
import { ColorPlace, MoodPlace, TypePlace } from './places'
import { ComponentsPlace } from './ComponentsPlace'
import { DevicesPlace } from './DevicesPlace'
import { Preview } from './Preview'
import { CookieNotice, getConsent } from './Cookie'
import { downloadProject, downloadRecipe } from './export'

export const CONTACT = 'tech.alphachain@gmail.com'

const PLACES = [
  { name: 'Mood', live: true, intro: 'Name the project, then decide how bright the page feels. Everything after this builds on it.' },
  { name: 'Color', live: true, intro: 'Three colors do most of the work. Keep the accent rare. Changing mood or feel resets these.' },
  { name: 'Type', live: true, intro: 'A heading face for titles and a body face for reading. Sizes are set once, here.' },
  { name: 'Components', live: true, intro: 'Paste one React component at a time. Add HTML or CSS if you need them. Order sets how they stack.' },
  { name: 'Devices', live: true, intro: 'See the design at each size. Pick a device or drag to any width in between.' },
  { name: 'Reveal', live: true, intro: 'Everything you chose, in one view.' },
]

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Footer({ onCookieSettings, children }: { onCookieSettings: () => void; children?: ReactNode }) {
  return (
    <footer className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 text-xs text-[var(--ink-soft)]">
      <a href="/terms" className="hover:text-[var(--text)]">Terms</a>
      <a href="/privacy" className="hover:text-[var(--text)]">Privacy</a>
      <button type="button" onClick={onCookieSettings} className="hover:text-[var(--text)]">Cookie settings</button>
      <a href={`mailto:${CONTACT}`} className="hover:text-[var(--text)]">{CONTACT}</a>
      {children}
    </footer>
  )
}

// Only the parts of the design that change how it looks. Typing a name or code does not replay the motion.
const lookKey = (d: Design) => JSON.stringify({ ...d, name: '', components: d.components.map((c) => c.id) })

export default function App() {
  const [design, setDesign] = useState<Design>(loadDesign)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState<number[]>([])
  const [motion, setMotion] = useState(() => (localStorage.getItem('webverse.motion') ?? (prefersReduced() ? 'off' : 'on')) === 'on')
  const [quiet, setQuiet] = useState(() => localStorage.getItem('webverse.quiet') === 'on')
  const [resolve, setResolve] = useState(0)
  const [showCookies, setShowCookies] = useState(getConsent() === null)
  const [showProjects, setShowProjects] = useState(false)
  const projects = loadProjects()
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => saveDesign(design), [design])
  useEffect(() => localStorage.setItem('webverse.motion', motion ? 'on' : 'off'), [motion])
  useEffect(() => localStorage.setItem('webverse.quiet', quiet ? 'on' : 'off'), [quiet])
  // A new look (mount included) and arriving at Reveal each replay the grain resolve.
  useEffect(() => setResolve((r) => r + 1), [lookKey(design)])
  useEffect(() => { if (step === 5) setResolve((r) => r + 1) }, [step])

  const update = (next: Partial<Design>) => setDesign((d) => ({ ...d, ...next }))
  const open = (d: Design) => { setDesign(d); setStep(0); setShowProjects(false) }
  const newProject = () => open(starterDesign())
  const place = PLACES[step]
  const firstLocked = PLACES.findIndex((p) => !p.live)
  const last = firstLocked === -1 ? PLACES.length - 1 : firstLocked - 1

  return (
    <div className="flex min-h-screen flex-col" data-motion={motion ? 'on' : 'off'}>
      <div className="h-px w-full bg-[var(--line)]">
        <div className="h-px bg-[var(--accent)] transition-[width] duration-700 ease-out" style={{ width: `${((step + 1) / PLACES.length) * 100}%` }} />
      </div>

      <div className="grid flex-1 grid-cols-1 md:grid-cols-[minmax(320px,460px)_1fr]">
        <section className="flex flex-col justify-between gap-12 p-8 md:p-14">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">Place {String(step + 1).padStart(2, '0')}, {place.name}</p>
            <h1 className="mt-4 font-serif text-5xl">{place.name}</h1>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-[var(--ink-soft)]">{place.intro}</p>
            <div className="mt-12">
              {step === 0 && <MoodPlace design={design} update={update} />}
              {step === 1 && <ColorPlace design={design} update={update} />}
              {step === 2 && <TypePlace design={design} update={update} />}
              {step === 3 && <ComponentsPlace design={design} update={update} />}
              {step === 4 && <DevicesPlace design={design} update={update} />}
              {step === 5 && (
                <div className="flex flex-col items-start gap-4">
                  <button type="button" onClick={() => downloadProject(design)} className="border border-[var(--accent)] px-6 py-2 text-sm text-[var(--accent)]">Download project</button>
                  <button type="button" onClick={() => downloadRecipe(design)} className="border-b border-[var(--line)] pb-1 text-sm text-[var(--ink-soft)] hover:text-[var(--text)]">Download design recipe</button>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              aria-label="Back"
              disabled={step === 0}
              onClick={() => setStep((s) => s - 1)}
              className="text-2xl text-[var(--ink-soft)] hover:text-[var(--text)] disabled:opacity-30"
            >
              ←
            </button>
            <button
              type="button"
              disabled={step >= last}
              onClick={() => { setDone((d) => (d.includes(step) ? d : [...d, step])); setStep((s) => s + 1) }}
              className="border border-[var(--accent)] px-6 py-2 text-sm text-[var(--accent)] disabled:border-[var(--line)] disabled:text-[var(--ink-soft)]"
            >
              Next place
            </button>
          </div>
        </section>

        <div
          className="relative min-h-[60vh] border-t border-[var(--line)] md:border-l md:border-t-0"
          style={{ cursor: motion ? 'none' : undefined }}
          onMouseMove={(e) => {
            const el = ringRef.current
            if (!el) return
            const r = e.currentTarget.getBoundingClientRect()
            el.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`
            el.style.opacity = '0.45'
          }}
          onMouseLeave={() => { if (ringRef.current) ringRef.current.style.opacity = '0' }}
        >
          <Preview
            design={design}
            width={step === 4 ? design.width : undefined}
            resolve={resolve}
            slow={step === 5}
            quiet={quiet}
            motion={motion}
          />
          {motion && (
            <div ref={ringRef} aria-hidden className="pointer-events-none absolute left-0 top-0 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--text)] opacity-0 transition-opacity duration-500" />
          )}
          <nav aria-label="Places" className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col items-end gap-4">
            {PLACES.map((p, i) => (
              <button
                key={p.name}
                type="button"
                disabled={!p.live}
                onClick={() => setStep(i)}
                aria-current={i === step ? 'step' : undefined}
                className="flex items-center gap-3 text-xs text-[var(--ink-soft)] disabled:opacity-40"
              >
                {i === step && <span className="text-[var(--text)]">{p.name}</span>}
                <span className={`h-px transition-all duration-700 ${i === step ? 'w-14 bg-[var(--accent)]' : 'w-4 bg-[var(--ink-soft)]'}`} />
                {done.includes(i) && !quiet && <span aria-hidden className="h-1 w-1 rounded-full bg-[var(--accent)] transition-opacity duration-[1200ms]" />}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <Footer onCookieSettings={() => setShowCookies(true)}>
        <button type="button" aria-pressed={motion} onClick={() => setMotion((m) => !m)} className="hover:text-[var(--text)]">
          Motion {motion ? 'on' : 'off'}
        </button>
        <button type="button" aria-pressed={quiet} onClick={() => setQuiet((q) => !q)} className="hover:text-[var(--text)]">
          Quiet mode {quiet ? 'on' : 'off'}
        </button>
        <button type="button" onClick={() => setShowProjects((v) => !v)} className="hover:text-[var(--text)]">Projects</button>
      </Footer>
      {showProjects && (
        <div className="border-t border-[var(--line)] px-6 py-4 text-sm">
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {projects.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => open(p)} className={p.id === design.id ? 'text-[var(--accent)]' : 'text-[var(--ink-soft)] hover:text-[var(--text)]'}>
                  {p.name || 'Untitled'}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={newProject} className="mt-3 text-[var(--ink-soft)] hover:text-[var(--text)]">New project</button>
        </div>
      )}
      <CookieNotice open={showCookies} onClose={() => setShowCookies(false)} />
    </div>
  )
}
