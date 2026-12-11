import { useState } from 'react'
import Editor, { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import type { Component, Design } from './design'

// Load Monaco from the app itself, not a CDN, so no request leaves the site for the editor.
loader.config({ monaco })

type Tab = 'react' | 'html' | 'css'
const TABS: { key: Tab; label: string; language: string }[] = [
  { key: 'react', label: 'React', language: 'javascript' },
  { key: 'html', label: 'HTML', language: 'html' },
  { key: 'css', label: 'CSS', language: 'css' },
]

const caption = (i: number) => `Component ${String(i + 1).padStart(3, '0')}`
const small = 'px-1 text-sm text-[var(--ink-soft)] hover:text-[var(--text)] disabled:opacity-30'

export function ComponentsPlace({ design, update }: { design: Design; update: (next: Partial<Design>) => void }) {
  const list = design.components
  const [selected, setSelected] = useState<string | null>(list[0]?.id ?? null)
  const [tab, setTab] = useState<Tab>('react')
  const current = list.find((c) => c.id === selected) ?? null

  const write = (next: Component[]) => update({ components: next })
  const edit = (id: string, patch: Partial<Component>) => write(list.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= list.length) return
    const next = [...list]
    ;[next[i], next[j]] = [next[j], next[i]]
    write(next)
  }
  const remove = (id: string) => {
    const next = list.filter((c) => c.id !== id)
    write(next)
    if (selected === id) setSelected(next[0]?.id ?? null)
  }
  const add = () => {
    const c: Component = { id: crypto.randomUUID(), react: '', html: '', css: '' }
    write([...list, c])
    setSelected(c.id)
    setTab('react')
  }

  return (
    <div className="space-y-8">
      <ul className="space-y-2">
        {list.map((c, i) => (
          <li key={c.id} className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelected(c.id)}
              aria-current={c.id === selected}
              className={`flex-1 border-b py-1 text-left text-base ${c.id === selected ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--ink-soft)]'}`}
            >
              {caption(i)}
            </button>
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className={small}>↑</button>
            <button type="button" aria-label="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)} className={small}>↓</button>
            <button type="button" aria-label="Remove" onClick={() => remove(c.id)} className={small}>×</button>
          </li>
        ))}
      </ul>

      <button type="button" onClick={add} className="border border-[var(--line)] px-4 py-2 text-sm hover:border-[var(--text)]">
        Add component
      </button>

      {current && (
        <div className="space-y-3">
          <div className="flex gap-6 text-sm">
            {TABS.map((t) => (
              <button key={t.key} type="button" onClick={() => setTab(t.key)} aria-pressed={tab === t.key} className={tab === t.key ? 'text-[var(--accent)]' : 'text-[var(--ink-soft)]'}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="h-80 overflow-hidden border border-[var(--line)]">
            <Editor
              height="100%"
              theme="vs-dark"
              language={TABS.find((t) => t.key === tab)!.language}
              value={current[tab]}
              onChange={(v) => edit(current.id, { [tab]: v ?? '' })}
              options={{ minimap: { enabled: false }, fontSize: 13, wordWrap: 'on', scrollBeyondLastLine: false }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
