import type { ReactNode } from 'react'
import { BODY_FONTS, type Design, type Feel, HEADING_FONTS, HEX, type Mood, starterDesign } from './design'

interface PlaceProps {
  design: Design
  update: (next: Partial<Design>) => void
}

const field = 'block w-full border-b border-[var(--line)] bg-transparent py-2 text-base outline-none focus:border-[var(--accent)]'
const label = 'text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]'

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`border-b py-2 pr-6 text-left text-lg transition-colors duration-700 ${
        active ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--ink-soft)] hover:text-[var(--text)]'
      }`}
    >
      {children}
    </button>
  )
}

export function MoodPlace({ design, update }: PlaceProps) {
  const setMood = (mood: Mood) => update({ mood, colors: starterDesign(mood, design.feel).colors })
  const setFeel = (feel: Feel) => update({ feel, colors: starterDesign(design.mood, feel).colors })
  return (
    <div className="space-y-10">
      <label className="block">
        <span className={label}>Project name</span>
        <input className={`${field} font-serif text-3xl`} value={design.name} onChange={(e) => update({ name: e.target.value })} maxLength={40} />
      </label>
      <div className="space-y-3">
        <span className={label}>Light or dark</span>
        <div className="flex gap-8">
          <Choice active={design.mood === 'light'} onClick={() => setMood('light')}>Light</Choice>
          <Choice active={design.mood === 'dark'} onClick={() => setMood('dark')}>Dark</Choice>
        </div>
      </div>
      <div className="space-y-3">
        <span className={label}>Starting feel</span>
        <div className="flex flex-col items-start">
          <Choice active={design.feel === 'quiet'} onClick={() => setFeel('quiet')}>Quiet</Choice>
          <Choice active={design.feel === 'warm'} onClick={() => setFeel('warm')}>Warm</Choice>
          <Choice active={design.feel === 'sharp'} onClick={() => setFeel('sharp')}>Sharp</Choice>
        </div>
      </div>
    </div>
  )
}

const ROLES: { key: keyof Design['colors']; name: string; hint: string }[] = [
  { key: 'background', name: 'Background', hint: 'The ground everything sits on.' },
  { key: 'text', name: 'Text', hint: 'Headings and body copy.' },
  { key: 'accent', name: 'Accent', hint: 'Used rarely, for one or two details.' },
]

export function ColorPlace({ design, update }: PlaceProps) {
  const setColor = (key: keyof Design['colors'], value: string) => update({ colors: { ...design.colors, [key]: value } })
  return (
    <div className="space-y-8">
      {ROLES.map((role) => {
        const value = design.colors[role.key]
        return (
          <div key={role.key} className="grid grid-cols-[1fr_auto] items-end gap-4">
            <label className="block">
              <span className={label}>{role.name}</span>
              <input
                className={`${field} font-mono`}
                value={value}
                maxLength={7}
                aria-invalid={!HEX.test(value)}
                onChange={(e) => {
                  const v = e.target.value.trim()
                  if (HEX.test(v)) setColor(role.key, v.toLowerCase())
                  else update({ colors: { ...design.colors, [role.key]: v } })
                }}
              />
              <span className="mt-2 block text-sm text-[var(--ink-soft)]">{HEX.test(value) ? role.hint : 'Use six digits, like #0d181c.'}</span>
            </label>
            <input
              type="color"
              aria-label={`${role.name} picker`}
              value={HEX.test(value) ? value : '#000000'}
              onChange={(e) => setColor(role.key, e.target.value)}
              className="h-10 w-14 cursor-pointer border border-[var(--line)] bg-transparent"
            />
          </div>
        )
      })}
    </div>
  )
}

function FontSelect({ value, options, onChange, name }: { value: string; options: readonly string[]; onChange: (v: string) => void; name: string }) {
  return (
    <label className="block">
      <span className={label}>{name}</span>
      <select className={`${field} bg-[var(--ink)]`} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((f) => (
          <option key={f} value={f}>{f}</option>
        ))}
      </select>
    </label>
  )
}

export function TypePlace({ design, update }: PlaceProps) {
  return (
    <div className="space-y-10">
      <FontSelect name="Heading typeface" value={design.headingFont} options={HEADING_FONTS} onChange={(headingFont) => update({ headingFont })} />
      <FontSelect name="Body typeface" value={design.bodyFont} options={BODY_FONTS} onChange={(bodyFont) => update({ bodyFont })} />
      <label className="block">
        <span className={label}>Body size, {design.baseSize}px</span>
        <input type="range" min={14} max={22} step={1} value={design.baseSize} onChange={(e) => update({ baseSize: Number(e.target.value) })} className="mt-3 block w-full accent-[var(--accent)]" />
      </label>
      <label className="block">
        <span className={label}>Heading scale, {design.scale.toFixed(2)}</span>
        <input type="range" min={1.2} max={1.5} step={0.01} value={design.scale} onChange={(e) => update({ scale: Number(e.target.value) })} className="mt-3 block w-full accent-[var(--accent)]" />
      </label>
    </div>
  )
}
