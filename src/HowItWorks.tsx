import { useState } from 'react'
import { Footer } from './App'
import { CookieNotice, getConsent } from './Cookie'

const STEPS = [
  { title: 'Choose a mood', body: 'Name the project and decide whether it feels light or dark.' },
  { title: 'Set the colors', body: 'Three roles: background, text and one rare accent.' },
  { title: 'Pick the type', body: 'A heading face, a body face and their sizes.' },
]

export function HowItWorks() {
  const [showCookies, setShowCookies] = useState(getConsent() === null)
  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16">
        <a href="/" className="text-sm text-[var(--ink-soft)] hover:text-[var(--text)]">← Back to Webverse</a>
        <h1 className="mt-10 font-serif text-5xl">How it works</h1>
        <p className="mt-6 text-lg leading-relaxed text-[var(--ink-soft)]">
          You build a design one place at a time. Each choice shows up in the preview at once, so you see the result before you spend any AI credits.
        </p>
        <ol className="mt-12 space-y-10">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-4">
              <span className="font-serif text-2xl text-[var(--accent)]">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h2 className="text-xl">{s.title}</h2>
                <p className="mt-2 leading-relaxed text-[var(--ink-soft)]">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>
      <Footer onCookieSettings={() => setShowCookies(true)} />
      <CookieNotice open={showCookies} onClose={() => setShowCookies(false)} />
    </div>
  )
}
