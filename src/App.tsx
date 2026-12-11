import { useEffect, useState } from 'react'
import { type Design, loadDesign, saveDesign } from './design'
import { ColorPlace, MoodPlace, TypePlace } from './places'
import { ComponentsPlace } from './ComponentsPlace'
import { DevicesPlace } from './DevicesPlace'
import { Preview } from './Preview'
import { CookieNotice, getConsent } from './Cookie'

export const CONTACT = 'tech.alphachain@gmail.com'

// Phase 1 builds the first three places. The rest are listed so the journey shape is visible, but stay locked.
const PLACES = [
  { name: 'Mood', live: true, intro: 'Name the project, then decide how bright the page feels. Everything after this builds on it.' },
  { name: 'Color', live: true, intro: 'Three colors do most of the work. Keep the accent rare. Changing mood or feel resets these.' },
  { name: 'Type', live: true, intro: 'A heading face for titles and a body face for reading. Sizes are set once, here.' },
  { name: 'Components', live: true, intro: 'Paste one React component at a time. Add HTML or CSS if you need them. Order sets how they stack.' },
  { name: 'Devices', live: true, intro: 'See the design at each size. Pick a device or drag to any width in between.' },
  { name: 'Reveal', live: false, intro: '' },
]

export function Footer({ onCookieSettings }: { onCookieSettings: () => void }) {
  return (
    <footer className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 text-xs text-[var(--ink-soft)]">
      <a href={`mailto:${CONTACT}`} className="hover:text-[var(--text)]">{CONTACT}</a>
      <button type="button" onClick={onCookieSettings} className="hover:text-[var(--text)]">Cookie settings</button>
    </footer>
  )
}

export default function App() {
  const [design, setDesign] = useState<Design>(loadDesign)
  const [step, setStep] = useState(0)
  const [showCookies, setShowCookies] = useState(getConsent() === null)

  useEffect(() => saveDesign(design), [design])

  const update = (next: Partial<Design>) => setDesign((d) => ({ ...d, ...next }))
  const place = PLACES[step]
  const firstLocked = PLACES.findIndex((p) => !p.live)
  const last = firstLocked === -1 ? PLACES.length - 1 : firstLocked - 1

  return (
    <div className="flex min-h-screen flex-col">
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
              onClick={() => setStep((s) => s + 1)}
              className="border border-[var(--accent)] px-6 py-2 text-sm text-[var(--accent)] disabled:border-[var(--line)] disabled:text-[var(--ink-soft)]"
            >
              Next place
            </button>
          </div>
        </section>

        <div className="relative min-h-[60vh] border-t border-[var(--line)] md:border-l md:border-t-0">
          <Preview design={design} width={step === 4 ? design.width : undefined} />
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
              </button>
            ))}
          </nav>
        </div>
      </div>

      <Footer onCookieSettings={() => setShowCookies(true)} />
      <CookieNotice open={showCookies} onClose={() => setShowCookies(false)} />
    </div>
  )
}
