import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { tagBookingLinks } from './clickSource'

tagBookingLinks()

const rootElement = document.getElementById('root')!
const application = (
  <StrictMode>
    <App path={window.location.pathname} />
  </StrictMode>
)

if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, application)
} else {
  createRoot(rootElement).render(application)
}
