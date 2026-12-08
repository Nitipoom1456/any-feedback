import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/mali/500.css'
import '@fontsource/mali/600.css'
import '@fontsource/ibm-plex-sans-thai-looped/400.css'
import '@fontsource/ibm-plex-sans-thai-looped/500.css'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
