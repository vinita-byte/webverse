import JSZip from 'jszip'
import type { Design } from './design'

// Each font we ship maps to its package, so the exported project installs the same files.
const FONT_PACKAGES: Record<string, string> = {
  'Cormorant Garamond': 'cormorant-garamond',
  Fraunces: 'fraunces',
  Inter: 'inter',
  'IBM Plex Sans': 'ibm-plex-sans',
}

const slug = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-design'
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const pad = (i: number) => `Component${String(i + 1).padStart(3, '0')}`

export function buildProject(d: Design): Record<string, string> {
  const fonts = [...new Set([d.headingFont, d.bodyFont])].map((f) => FONT_PACKAGES[f])
  const files: Record<string, string> = {
    'package.json': JSON.stringify(
      {
        name: slug(d.name),
        private: true,
        type: 'module',
        scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
        dependencies: {
          react: '^19.3.1',
          'react-dom': '^19.3.1',
          ...Object.fromEntries(fonts.map((f) => [`@fontsource/${f}`, '^5.3.1'])),
        },
        devDependencies: { vite: '^8.4.0', '@vitejs/plugin-react': '^6.3.0' },
      },
      null,
      2,
    ),
    'index.html': `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${esc(d.name)}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`,
    'vite.config.js': `import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\nexport default defineConfig({ plugins: [react()] })\n`,
    'src/main.tsx': `import { StrictMode } from 'react'\nimport { createRoot } from 'react-dom/client'\nimport './theme.css'\nimport App from './App'\n\ncreateRoot(document.getElementById('root')!).render(\n  <StrictMode>\n    <App />\n  </StrictMode>,\n)\n`,
    'src/theme.css': [
      ...fonts.map((f) => `@import "@fontsource/${f}/400.css";`),
      '',
      ':root {',
      `  --background: ${d.colors.background};`,
      `  --text: ${d.colors.text};`,
      `  --accent: ${d.colors.accent};`,
      `  --heading: "${d.headingFont}", Georgia, serif;`,
      `  --body: "${d.bodyFont}", system-ui, sans-serif;`,
      `  --base: ${d.baseSize}px;`,
      `  --scale: ${d.scale};`,
      '}',
      '',
      'body { margin: 0; background: var(--background); color: var(--text); font: var(--base)/1.6 var(--body); }',
      'h1, h2, h3 { font-family: var(--heading); }',
      '',
    ].join('\n'),
    'src/components.css': d.components.map((c) => c.css).join('\n\n') + '\n',
    'src/App.tsx': [
      `import './components.css'`,
      ...d.components.map((_, i) => `import C${i} from './components/${pad(i)}'`),
      '',
      'export default function App() {',
      '  return (',
      '    <>',
      ...d.components.flatMap((c, i) => [
        `      <div dangerouslySetInnerHTML={{ __html: ${JSON.stringify(c.html)} }} />`,
        `      <C${i} />`,
      ]),
      '    </>',
      '  )',
      '}',
      '',
    ].join('\n'),
    'src/backend.ts': '// Empty on purpose. Connect a backend here when your project needs one.\nexport {}\n',
    'README.md': [
      `# ${d.name}`,
      '',
      'This project came from Webverse. Your colors, fonts and components are all in this folder.',
      '',
      '## Open it',
      '',
      '1. Install Node.js from nodejs.org if you do not have it.',
      '2. In this folder, run `npm install`.',
      '3. Run `npm run dev` and open the address it shows.',
      '',
      '## Where things are',
      '',
      '- `src/theme.css` holds your colors, fonts and sizes. Change them here to change the whole design.',
      '- `src/components/` holds each component you pasted, in order.',
      '- `src/App.tsx` puts them on the page in that order.',
      '- `src/components.css` holds the CSS you added.',
      '- `src/backend.ts` is empty on purpose. A backend can connect here later.',
      '',
      '## Build the site',
      '',
      'Run `npm run build`. The finished files appear in `dist`.',
      '',
    ].join('\n'),
  }
  d.components.forEach((c, i) => (files[`src/components/${pad(i)}.tsx`] = c.react + '\n'))
  return files
}

export function buildRecipe(d: Design): string {
  return [
    `# ${d.name}`,
    '',
    `Mood: ${d.mood}, ${d.feel} feel`,
    '',
    '## Colors',
    '',
    `- Background: ${d.colors.background}`,
    `- Text: ${d.colors.text}`,
    `- Accent: ${d.colors.accent}`,
    '',
    '## Type',
    '',
    `- Heading: ${d.headingFont}`,
    `- Body: ${d.bodyFont}, ${d.baseSize}px`,
    `- Heading scale: ${d.scale.toFixed(2)}`,
    '',
    '## Components',
    '',
    ...(d.components.length ? d.components.map((_, i) => `${i + 1}. ${pad(i).replace('Component', 'Component ')}`) : ['None yet.']),
    '',
  ].join('\n')
}

function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export async function downloadProject(d: Design) {
  const zip = new JSZip()
  for (const [path, content] of Object.entries(buildProject(d))) zip.file(path, content)
  download(await zip.generateAsync({ type: 'blob' }), `${slug(d.name)}.zip`)
}

export function downloadRecipe(d: Design) {
  download(new Blob([buildRecipe(d)], { type: 'text/markdown' }), `${slug(d.name)}-recipe.md`)
}
