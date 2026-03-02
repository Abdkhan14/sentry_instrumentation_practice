import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import * as Sentry from '@sentry/react'
import './index.css'
import App from './App.jsx'

Sentry.init({
  dsn: 'https://3c3d31a1d05b7b5b0033a16ac0a0c366@o4510976057475072.ingest.us.sentry.io/4510976060882944',
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration(),
  ],
  // Capture 100% of transactions while learning
  tracesSampleRate: 1.0,
  // Capture replays only on errors while learning
  replaysSessionSampleRate: 0.0,
  replaysOnErrorSampleRate: 1.0,
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
