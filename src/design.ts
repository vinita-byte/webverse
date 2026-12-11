export type Mood = 'light' | 'dark'
export type Feel = 'quiet' | 'warm' | 'sharp'

export interface Design {
  name: string
  mood: Mood
  feel: Feel
  colors: { background: string; text: string; accent: string }
  headingFont: string
  bodyFont: string
  baseSize: number // px for body text
  scale: number // heading ratio
  components: Component[]
  width: number // preview frame width in px
}

export interface Component {
  id: string
  react: string // a React component, default export
  html: string
  css: string
}

// Self-hosted fonts only. Each key matches a font family name we ship.
export const HEADING_FONTS = ['Cormorant Garamond', 'Fraunces'] as const
export const BODY_FONTS = ['Inter', 'IBM Plex Sans'] as const

const FEEL_PALETTES: Record<Feel, Record<Mood, Design['colors']>> = {
  quiet: {
    dark: { background: '#0d181c', text: '#ece8df', accent: '#c9a24a' },
    light: { background: '#f4f0e8', text: '#1d2326', accent: '#c9a24a' },
  },
  warm: {
    dark: { background: '#1a1410', text: '#f1e6d4', accent: '#d08a4a' },
    light: { background: '#f7efe2', text: '#2a1f16', accent: '#b5652e' },
  },
  sharp: {
    dark: { background: '#0a0a0a', text: '#f5f5f5', accent: '#c9a24a' },
    light: { background: '#ffffff', text: '#0a0a0a', accent: '#c9a24a' },
  },
}

export function starterDesign(mood: Mood = 'dark', feel: Feel = 'quiet'): Design {
  return {
    name: 'Untitled',
    mood,
    feel,
    colors: { ...FEEL_PALETTES[feel][mood] },
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Inter',
    baseSize: 16,
    scale: 1.333,
    components: [],
    width: 1280,
  }
}

const KEY = 'webverse.design'

export function loadDesign(): Design {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...starterDesign(), ...JSON.parse(raw) }
  } catch {
    // Corrupt storage: start fresh rather than crash.
  }
  return starterDesign()
}

export function saveDesign(design: Design) {
  localStorage.setItem(KEY, JSON.stringify(design))
}

export const HEX = /^#[0-9a-fA-F]{6}$/
