import type { Design } from './design'

const DEVICES = [
  { name: 'Phone', width: 390 },
  { name: 'Tablet', width: 820 },
  { name: 'Laptop', width: 1280 },
  { name: 'Desktop', width: 1600 },
]

export function DevicesPlace({ design, update }: { design: Design; update: (next: Partial<Design>) => void }) {
  return (
    <div className="space-y-10">
      <div>
        <p className="font-serif text-8xl font-light leading-none">{design.width}</p>
        <p className="mt-2 text-xl italic text-[var(--ink-soft)]">px</p>
      </div>
      <input
        type="range"
        min={320}
        max={1600}
        step={1}
        aria-label="Frame width"
        value={design.width}
        onChange={(e) => update({ width: Number(e.target.value) })}
        className="block w-full accent-[var(--accent)]"
      />
      <div className="flex flex-col items-start">
        {DEVICES.map((d) => (
          <button
            key={d.name}
            type="button"
            onClick={() => update({ width: d.width })}
            aria-pressed={design.width === d.width}
            className={`border-b py-2 pr-6 text-left text-lg transition-colors duration-700 ${
              design.width === d.width ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent text-[var(--ink-soft)] hover:text-[var(--text)]'
            }`}
          >
            {d.name}, {d.width}px
          </button>
        ))}
      </div>
    </div>
  )
}
