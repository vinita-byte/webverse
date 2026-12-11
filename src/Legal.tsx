import { useState, type ReactNode } from 'react'
import { CONTACT, Footer } from './App'
import { CookieNotice, getConsent } from './Cookie'

const UPDATED = '11 December 2026'

function Page({ title, children }: { title: string; children: ReactNode }) {
  const [showCookies, setShowCookies] = useState(getConsent() === null)
  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16">
        <a href="/" className="text-sm text-[var(--ink-soft)] hover:text-[var(--text)]">← Back to Webverse</a>
        <h1 className="mt-10 font-serif text-5xl">{title}</h1>
        <p className="mt-4 text-sm text-[var(--ink-soft)]">Last updated {UPDATED}</p>
        <div className="mt-10 space-y-8 leading-relaxed">{children}</div>
      </main>
      <Footer onCookieSettings={() => setShowCookies(true)} />
      <CookieNotice open={showCookies} onClose={() => setShowCookies(false)} />
    </div>
  )
}

const H = ({ children }: { children: ReactNode }) => <h2 className="font-serif text-2xl">{children}</h2>

export function Terms() {
  return (
    <Page title="Terms">
      <section>
        <H>What Webverse is</H>
        <p className="mt-3">Webverse is a free web app for building a visual design one place at a time and seeing it in a live preview. It runs in your browser. There are no accounts and no payments.</p>
      </section>
      <section>
        <H>Acceptable use</H>
        <p className="mt-3">Do not use Webverse to build or spread content that is illegal, or to try to break, overload or probe the service. Only paste code and upload fonts you have the right to use.</p>
      </section>
      <section>
        <H>Your designs</H>
        <p className="mt-3">You own the designs, code, text and files you bring to Webverse or create in it. We do not claim any rights to them.</p>
      </section>
      <section>
        <H>No warranty</H>
        <p className="mt-3">Webverse is provided as is. We do not promise it will always be available, or that an exported project will run in every setup.</p>
      </section>
      <section>
        <H>Limits of liability</H>
        <p className="mt-3">To the extent the law allows, we are not liable for indirect loss, loss of data stored in your browser, or problems caused by code you paste or export.</p>
      </section>
      <section>
        <H>Changes</H>
        <p className="mt-3">We may change these terms. We will change the date at the top when we do. Continuing to use Webverse after a change means you accept it.</p>
      </section>
      <section>
        <H>Contact</H>
        <p className="mt-3"><a href={`mailto:${CONTACT}`} className="text-[var(--accent)]">{CONTACT}</a></p>
      </section>
    </Page>
  )
}

export function Privacy() {
  return (
    <Page title="Privacy">
      <section>
        <H>What we store</H>
        <p className="mt-3">Your design is saved only in your own browser. We do not keep a copy on a server. Fonts you upload stay in your browser until you reload. There are no accounts, so we do not ask for your name or email. Your cookie choice is saved in your browser as one value.</p>
      </section>
      <section>
        <H>Pasted code</H>
        <p className="mt-3">Code you paste runs in a sandbox in your browser. It is not sent to our server.</p>
      </section>
      <section>
        <H>Third parties</H>
        <ul className="mt-3 list-disc space-y-3 pl-5">
          <li>Vercel hosts this site. As any web host does, it receives requests for pages and files, which include your IP address.</li>
          <li>The live preview loads React, three.js and any other package your pasted code imports from esm.sh, and Tailwind styles from cdn.tailwindcss.com. Both services receive requests for those files, which include your IP address. They do not receive what you type. Pasted code runs in a sandboxed frame in your browser.</li>
          <li>The preview loads the fonts in your design from Google Fonts. That includes the starting fonts. Google receives your IP address and the font names.</li>
        </ul>
      </section>
      <section>
        <H>Cookies and storage</H>
        <p className="mt-3">We do not set cookies. Webverse uses browser storage for your design and your cookie choice. Nothing else is stored, and no analytics run.</p>
      </section>
      <section>
        <H>Your control</H>
        <p className="mt-3">Clear Webverse's data in your browser to remove your design. Download the project first if you want to keep it.</p>
      </section>
      <section>
        <H>Contact</H>
        <p className="mt-3"><a href={`mailto:${CONTACT}`} className="text-[var(--accent)]">{CONTACT}</a></p>
      </section>
    </Page>
  )
}
