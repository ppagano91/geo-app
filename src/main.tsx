import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import 'cesium/Build/Cesium/Widgets/widgets.css'

if (typeof window !== 'undefined') {
  ;(window as { CESIUM_BASE_URL?: string }).CESIUM_BASE_URL = '/cesium'
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
