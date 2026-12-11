import type { CSSProperties } from 'react'
import type { Design } from './design'

// The hero of the screen. Everything here is driven by the design, so each choice shows up at once.
export function Preview({ design }: { design: Design }) {
  const style = {
    background: design.colors.background,
    color: design.colors.text,
    '--accent': design.colors.accent,
    '--heading': `"${design.headingFont}", Georgia, serif`,
    '--body': `"${design.bodyFont}", system-ui, sans-serif`,
    '--base': `${design.baseSize}px`,
    '--scale': design.scale,
  } as CSSProperties

  return (
    <div className="flex h-full items-center justify-center p-10">
      <article style={style} className="aspect-[16/10] w-full max-w-4xl overflow-hidden p-16 transition-colors duration-700">
        <p style={{ fontFamily: 'var(--body)', fontSize: 'calc(var(--base) * 0.75)', color: 'var(--accent)' }} className="tracking-[0.2em] uppercase">
          {design.name || 'Untitled'}
        </p>
        <h1
          style={{
            fontFamily: 'var(--heading)',
            fontSize: `calc(var(--base) * var(--scale) * var(--scale) * var(--scale) * 1.6)`,
            lineHeight: 1.05,
          }}
          className="mt-6"
        >
          A quiet place to begin.
        </h1>
        <p style={{ fontFamily: 'var(--body)', fontSize: 'var(--base)', lineHeight: 1.7 }} className="mt-8 max-w-xl opacity-80">
          Every choice you make shows up here as you make it.
        </p>
        <span style={{ fontFamily: 'var(--body)', borderColor: 'var(--accent)', fontSize: 'var(--base)' }} className="mt-10 inline-block border-b pb-1">
          Start
        </span>
      </article>
    </div>
  )
}
