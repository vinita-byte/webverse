import { useState, type ReactNode } from 'react'
import { type Bg, type Design, type Target, type TextStyle, type Upload, LABELS } from './design'
import { GOOGLE_FONTS } from './fonts'

const PRESETS = ['#ff7a1a', '#ff9f1c', '#ffb86b', '#ffd23f', '#fff176', '#fff4d6', '#2a1a00', '#000000', '#ffffff']

const field = 'block w-full border border-black bg-black px-3 py-2 text-sm text-[#fff4d6] outline-none focus:border-[var(--accent)]'
const label = 'text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]'
const toggle = (on: boolean) =>
  `min-w-9 border px-2 py-1 text-sm ${on ? 'border-[var(--accent)] bg-[var(--accent)] text-black' : 'border-[var(--line)] text-[var(--text)]'}`

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 border-t border-[var(--line)] pt-5">
      <h2 className={label}>{title}</h2>
      {children}
    </section>
  )
}

// A color role: palette swatches, a color wheel, and a hex field.
function ColorRow({ name, value, onChange }: { name: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm">{name}</span>
        <div className="flex items-center gap-2">
          <input type="color" aria-label={`${name} color wheel`} value={value} onChange={(e) => onChange(e.target.value)} className="h-7 w-9 cursor-pointer border border-black bg-black" />
          <input
            aria-label={`${name} hex`}
            className={`${field} w-28 font-mono`}
            value={value}
            maxLength={7}
            onChange={(e) => onChange(e.target.value.trim())}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button key={p} type="button" aria-label={`${name} ${p}`} onClick={() => onChange(p)} className="h-6 w-6 border border-black" style={{ background: p }} />
        ))}
      </div>
    </div>
  )
}

const FILES = { html: 'index.html', css: 'styles.css', react: 'Custom.tsx' } as const

const download = (name: string, text: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  URL.revokeObjectURL(url)
}

export function Editor({
  design,
  update,
  uploads,
  addUpload,
}: {
  design: Design
  update: (next: Partial<Design>) => void
  uploads: Upload[]
  addUpload: (u: Upload) => void
}) {
  const [target, setTarget] = useState<Target>('heading')
  // Code boxes keep drafts until Submit, so the preview only changes on purpose.
  const [drafts, setDrafts] = useState({ html: design.html, css: design.css, react: design.react })
  const st = design.styles[target]
  const setStyle = (patch: Partial<TextStyle>) => update({ styles: { ...design.styles, [target]: { ...st, ...patch } } })
  const setText = (t: Target, value: string) => update({ texts: { ...design.texts, [t]: value } })
  const setColor = (patch: Partial<Design['colors']>) => update({ colors: { ...design.colors, ...patch } })
  const fonts = [...GOOGLE_FONTS, ...uploads.map((u) => u.family)]

  const onFile = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const family = `Upload ${file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 ]/g, '')}`.trim()
      addUpload({ family, file: file.name, url: String(reader.result) })
      setStyle({ font: family })
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-6">
      <label className="block space-y-2">
        <span className={label}>Project name</span>
        <input className={`${field} font-serif text-lg`} value={design.name} maxLength={40} onChange={(e) => update({ name: e.target.value })} />
      </label>

      <Section title="Text">
        {(['heading', 'sub', 'body'] as Target[]).map((t) => (
          <label key={t} className="block space-y-1">
            <span className="text-sm">{LABELS[t]}</span>
            <input className={field} value={design.texts[t]} onChange={(e) => setText(t, e.target.value)} />
          </label>
        ))}
      </Section>

      <Section title="Typeface">
        <div className="flex gap-4 text-sm">
          {(['heading', 'sub', 'body'] as Target[]).map((t) => (
            <button key={t} type="button" aria-pressed={target === t} onClick={() => setTarget(t)} className={target === t ? 'text-[var(--accent)]' : 'text-[var(--ink-soft)]'}>
              {LABELS[t]}
            </button>
          ))}
        </div>
        <select aria-label="Font" className={field} value={st.font} onChange={(e) => setStyle({ font: e.target.value })}>
          {fonts.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <label className="block space-y-2 text-sm">
          <span>Upload a font (.ttf, .otf, .woff, .woff2)</span>
          <input type="file" accept=".ttf,.otf,.woff,.woff2" onChange={(e) => onFile(e.target.files?.[0])} className="block w-full text-sm" />
        </label>
        <div className="flex gap-2">
          <button type="button" aria-pressed={st.bold} onClick={() => setStyle({ bold: !st.bold })} className={`${toggle(st.bold)} font-bold`}>B</button>
          <button type="button" aria-pressed={st.italic} onClick={() => setStyle({ italic: !st.italic })} className={`${toggle(st.italic)} italic`}>I</button>
          <button type="button" aria-pressed={st.underline} onClick={() => setStyle({ underline: !st.underline })} className={`${toggle(st.underline)} underline`}>U</button>
        </div>
        <label className="block space-y-1 text-sm">
          <span>Size, {st.size}px</span>
          <input type="range" min={10} max={120} value={st.size} onChange={(e) => setStyle({ size: Number(e.target.value) })} className="block w-full accent-[var(--accent)]" />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Kerning (letter spacing), {st.spacing.toFixed(2)}em</span>
          <input type="range" min={-0.05} max={0.3} step={0.01} value={st.spacing} onChange={(e) => setStyle({ spacing: Number(e.target.value) })} className="block w-full accent-[var(--accent)]" />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Line height, {st.leading.toFixed(2)}</span>
          <input type="range" min={1} max={2} step={0.05} value={st.leading} onChange={(e) => setStyle({ leading: Number(e.target.value) })} className="block w-full accent-[var(--accent)]" />
        </label>
      </Section>

      <Section title="Colors">
        <div className="flex gap-4 text-sm">
          {(['solid', 'gradient'] as Bg[]).map((m) => (
            <button key={m} type="button" aria-pressed={design.colors.bgMode === m} onClick={() => setColor({ bgMode: m })} className={design.colors.bgMode === m ? 'text-[var(--accent)]' : 'text-[var(--ink-soft)]'}>
              {m === 'solid' ? 'Solid background' : 'Gradient background'}
            </button>
          ))}
        </div>
        <ColorRow name={design.colors.bgMode === 'gradient' ? 'Gradient start' : 'Background'} value={design.colors.bg} onChange={(v) => setColor({ bg: v })} />
        {design.colors.bgMode === 'gradient' && <ColorRow name="Gradient end" value={design.colors.bgEnd} onChange={(v) => setColor({ bgEnd: v })} />}
        <ColorRow name="Text" value={design.colors.text} onChange={(v) => setColor({ text: v })} />
        <ColorRow name="Accent" value={design.colors.accent} onChange={(v) => setColor({ accent: v })} />
      </Section>

      <Section title="Code">
        {(['html', 'css', 'react'] as const).map((k) => (
          <div key={k} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-mono text-xs">{FILES[k]}</span>
              <span className="flex gap-3 text-xs">
                <button type="button" onClick={() => navigator.clipboard.writeText(drafts[k])}>Copy</button>
                <button type="button" onClick={() => download(FILES[k], drafts[k])}>Download</button>
              </span>
            </div>
            <textarea
              rows={6}
              spellCheck={false}
              aria-label={FILES[k]}
              className={`${field} font-mono text-xs`}
              value={drafts[k]}
              onChange={(e) => setDrafts({ ...drafts, [k]: e.target.value })}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => update(drafts)}
          className="bg-[#ffd23f] px-4 py-2 text-sm text-black"
        >
          Submit code
        </button>
      </Section>
    </div>
  )
}
