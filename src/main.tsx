import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { HowItWorks } from './HowItWorks'

// Two public pages and the journey. Unknown paths fall back to the journey.
const page = window.location.pathname.replace(/\/$/, '')

createRoot(document.getElementById('root')!).render(
  <StrictMode>{page === '/how-it-works' ? <HowItWorks /> : <App />}</StrictMode>,
)
