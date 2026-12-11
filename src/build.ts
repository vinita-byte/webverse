import JSZip from 'jszip'
import { type Design, type TextStyle, type Upload, LABELS } from './design'
import { transform } from 'sucrase'
import { googleCss } from './fonts'

const slug = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-project'
const TARGETS = ['heading', 'sub', 'body'] as const

// Google fonts used by the three text styles. Uploaded fonts are not Google fonts.
export function googleFamilies(d: Design, uploads: Upload[]): string[] {
  return [...new Set(TARGETS.map((t) => d.styles[t].font))].filter((f) => !uploads.some((u) => u.family === f))
}

// One stylesheet for the preview and the download. fontSrc says where an uploaded font file lives.
// scope is the page root: body for downloads, :host inside the live preview.
export function buildStyles(d: Design, uploads: Upload[], fontSrc: (u: Upload) => string, scope = 'body'): string {
  const { colors: c } = d
  const bg = c.bgMode === 'gradient' ? `linear-gradient(135deg, ${c.bg}, ${c.bgEnd})` : c.bg
  const rule = (t: (typeof TARGETS)[number], s: TextStyle) =>
    `.t-${t} { font-family: "${s.font}", sans-serif; font-size: ${s.size}px; letter-spacing: ${s.spacing}em; line-height: ${s.leading}; font-weight: ${s.bold ? 700 : 400}; font-style: ${s.italic ? 'italic' : 'normal'}; text-decoration: ${s.underline ? 'underline' : 'none'}; margin: 0 0 0.5em; }`
  return [
    ...googleFamilies(d, uploads).map((f) => `@import url("${googleCss(f)}");`),
    ...uploads.map((u) => `@font-face { font-family: "${u.family}"; src: url("${fontSrc(u)}"); }`),
    `${scope} { --bg: ${c.bg}; --text: ${c.text}; --accent: ${c.accent}; margin: 0; padding: 32px; min-height: 100%; box-sizing: border-box; background: ${bg}; color: ${c.text}; font-family: sans-serif; }`,
    ...TARGETS.map((t) => rule(t, d.styles[t])),
    d.css,
  ].join('\n')
}

// The page itself: your three text lines, then the HTML box, then the React component.
export function buildApp(d: Design): string {
  const hasReact = d.react.trim() !== ''
  return [
    `import './styles.css'`,
    ...(hasReact ? [`import Custom from './Custom'`] : []),
    '',
    'export default function App() {',
    '  return (',
    '    <main>',
    `      <h1 className="t-heading">{${JSON.stringify(d.texts.heading)}}</h1>`,
    `      <h2 className="t-sub">{${JSON.stringify(d.texts.sub)}}</h2>`,
    `      <p className="t-body">{${JSON.stringify(d.texts.body)}}</p>`,
    `      <div dangerouslySetInnerHTML={{ __html: ${JSON.stringify(d.html)} }} />`,
    ...(hasReact ? ['      <Custom />'] : []),
    '    </main>',
    '  )',
    '}',
    '',
  ].join('\n')
}

// The React preview: one sandboxed page that loads React and three.js from esm.sh, Tailwind from its CDN.
// Only these packages resolve in the preview; anything else fails with a plain message.
const IMPORTS = {
  react: 'https://esm.sh/react@19',
  'react/': 'https://esm.sh/react@19/',
  'react-dom/': 'https://esm.sh/react-dom@19/',
  three: 'https://esm.sh/three@0.170.0',
  'three/': 'https://esm.sh/three@0.170.0/',
  // Most copy-paste components import this helper from a project folder that does not exist here.
  '@/lib/utils': `data:text/javascript,${encodeURIComponent("export const cn = (...c) => c.filter(Boolean).join(' ')")}`,
}

// Throws the compiler's message when the pasted component cannot be read.
// Any package a component imports is fetched from esm.sh, pinned to the same React and three.js the frame uses.
const PINS = 'react@19.3.1,react-dom@19.3.1,three@0.170.0'
const fromEsm = (code: string) =>
  code.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])([^'"]+)\2/g, (m, pre: string, q: string, spec: string) => {
    const shared = Object.keys(IMPORTS).some((k) => spec === k || (k.endsWith('/') && spec.startsWith(k)))
    if (shared || /^[./]|^https?:/.test(spec)) return m
    return `${pre}${q}https://esm.sh/${spec}?deps=${PINS}${q}`
  })

export function reactFrame(d: Design, uploads: Upload[]): string {
  const { code: transformed } = transform(d.react, { transforms: ['typescript', 'jsx'], jsxRuntime: 'automatic' })
  const code = fromEsm(transformed)
  const css = buildStyles(d, uploads, (u) => u.url).split('\n').filter((l) => !l.startsWith('@import')).join('\n')
  const fonts = googleFamilies(d, uploads).map((f) => `<link rel="stylesheet" href="${googleCss(f)}">`).join('\n')
  // Escaping < keeps the component text from closing the script tag early.
  const source = JSON.stringify(code).replace(/</g, '\\u003c')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<script src="https://cdn.tailwindcss.com"></script>
${fonts}
<style>html,body,#root{height:100%;margin:0}
${css}</style>
<script type="importmap">${JSON.stringify({ imports: IMPORTS })}</script>
</head>
<body>
<div id="root"></div>
<script type="module">
const send = (message) => parent.postMessage({ webverseError: message }, '*')
addEventListener('error', (e) => send(e.message))
addEventListener('unhandledrejection', (e) => send(String(e.reason?.message ?? e.reason)))
try {
  const { createRoot } = await import('react-dom/client')
  const { createElement } = await import('react')
  const url = URL.createObjectURL(new Blob([${source}], { type: 'text/javascript' }))
  const { default: Custom } = await import(url)
  createRoot(document.getElementById('root')).render(createElement(Custom))
} catch (e) {
  send(String(e?.message ?? e))
}
</script>
</body>
</html>
`
}

export async function downloadProject(d: Design, uploads: Upload[]) {
  const zip = new JSZip()
  const hasReact = d.react.trim() !== ''
  zip.file('package.json', JSON.stringify({
    name: slug(d.name),
    private: true,
    type: 'module',
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    dependencies: { react: '^19.3.1', 'react-dom': '^19.3.1' },
    devDependencies: { vite: '^8.4.0', '@vitejs/plugin-react': '^6.3.0' },
  }, null, 2))
  zip.file('index.html', `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${d.name.replace(/[&<>"]/g, '')}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`)
  zip.file('vite.config.js', `import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({ plugins: [react()] })\n`)
  zip.file('src/main.tsx', `import { StrictMode } from 'react'\nimport { createRoot } from 'react-dom/client'\nimport App from './App'\n\ncreateRoot(document.getElementById('root')!).render(\n  <StrictMode>\n    <App />\n  </StrictMode>,\n)\n`)
  zip.file('src/App.tsx', buildApp(d))
  zip.file('src/styles.css', buildStyles(d, uploads, (u) => `/fonts/${u.file}`))
  if (hasReact) zip.file('src/Custom.tsx', d.react + '\n')
  for (const u of uploads) zip.file(`public/fonts/${u.file}`, u.url.split(',')[1], { base64: true })
  zip.file('README.md', [
    `# ${d.name}`,
    '',
    'Made with Webverse. Everything you chose is in this folder.',
    '',
    '## Open it',
    '',
    '1. Install Node.js from nodejs.org if you do not have it.',
    '2. In this folder, run `npm install`, then `npm run dev`.',
    '',
    '## Where things are',
    '',
    `- \`src/styles.css\` holds the fonts, sizes, spacing and colors. ${LABELS.heading}, ${LABELS.sub} and ${LABELS.body} each have a class.`,
    '- `src/App.tsx` holds your text and the HTML you added.',
    ...(hasReact ? ['- `src/Custom.tsx` holds your React component. It must export default.'] : []),
    '- `public/fonts/` holds any font files you uploaded.',
    '',
    'Give this folder to your coding agent and ask it to change anything you like.',
    '',
  ].join('\n'))

  const blob = await zip.generateAsync({ type: 'blob' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${slug(d.name)}.zip`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
