export type Target = 'heading' | 'sub' | 'body'
export type Bg = 'solid' | 'gradient'

export interface TextStyle {
  font: string // a Google font name, or the name of an uploaded font
  size: number // px
  spacing: number // letter spacing in em (kerning)
  leading: number // line height
  bold: boolean
  italic: boolean
  underline: boolean
}

export interface Upload {
  family: string // name used in CSS
  file: string // the file name, shown in the list
  url: string // data URL, kept in memory only
}

export interface Design {
  name: string
  texts: Record<Target, string>
  styles: Record<Target, TextStyle>
  colors: { bgMode: Bg; bg: string; bgEnd: string; text: string; accent: string }
  html: string
  css: string
  react: string
}

export const LABELS: Record<Target, string> = { heading: 'Heading', sub: 'Subheading', body: 'Body' }

const DEFAULT_STYLES: Record<Target, TextStyle> = {
  heading: { font: 'Fraunces', size: 56, spacing: 0, leading: 1.1, bold: true, italic: false, underline: false },
  sub: { font: 'Fraunces', size: 28, spacing: 0, leading: 1.2, bold: false, italic: true, underline: false },
  body: { font: 'Inter', size: 18, spacing: 0, leading: 1.6, bold: false, italic: false, underline: false },
}

export function starterDesign(): Design {
  return {
    name: 'My project',
    texts: {
      heading: 'Hello, world',
      sub: 'A subheading to set the tone',
      body: 'Write a few lines of body text here. Change the font, size and spacing and watch it update.',
    },
    styles: structuredClone(DEFAULT_STYLES),
    colors: { bgMode: 'solid', bg: '#fff4d6', bgEnd: '#ffd23f', text: '#2a1a00', accent: '#ff7a1a' },
    html: '',
    css: '',
    react: '',
  }
}

const KEY = 'webverse.design.v2' // new shape, so older saves are ignored

export function loadDesign(): Design {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...starterDesign(), ...JSON.parse(raw) }
  } catch {
    // Corrupt storage: start fresh rather than crash.
  }
  return starterDesign()
}

// Uploaded fonts are not saved. They are too big for browser storage, so they last until you reload.
export function saveDesign(design: Design) {
  localStorage.setItem(KEY, JSON.stringify(design))
}

export const HEX = /^#[0-9a-fA-F]{6}$/
