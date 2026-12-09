import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './styles/microInteractions.css'
import './styles/visualPolish.css'
import './styles/photoGlow.css'
import './styles/natureTextures.css'
import topographicImage from './assets/topographic-contours.svg'
import App from './App.jsx'

document.documentElement.style.setProperty('--topographic-image', `url("${topographicImage}")`)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
