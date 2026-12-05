// Fonts are self-hosted (same origin, no render-blocking third-party CSS).
import '@fontsource-variable/schibsted-grotesk'
import '@fontsource/geist-mono/400.css'
import '@fontsource/geist-mono/500.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
const root = document.getElementById('root')
// Public pages arrive prerendered (scripts/prerender.mjs): take over that
// HTML instead of throwing it away. Everything else starts from empty.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
