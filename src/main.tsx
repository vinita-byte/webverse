import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { HowItWorks } from './HowItWorks'
import { Privacy, Terms } from './Legal'

// Public pages first. Any other path is the journey.
const page = window.location.pathname.replace(/\/$/, '')

createRoot(document.getElementById('root')!).render(
  <StrictMode>{page === '/how-it-works' ? <HowItWorks /> : page === '/terms' ? <Terms /> : page === '/privacy' ? <Privacy /> : <App />}</StrictMode>,
)
