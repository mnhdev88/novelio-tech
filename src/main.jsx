import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.jsx'
import { initClickTracking } from './utils/analytics.js'
import { rememberAttribution } from './utils/attribution.js'

// Global delegated tracking for phone/email + CTA clicks (fires gtag events).
initClickTracking()
// Keep the ad campaign tags (utm_*, click ids) from the landing URL for the visit.
rememberAttribution()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)
