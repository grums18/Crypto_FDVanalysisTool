import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Make sure the element exists before creating root
const container = document.getElementById('root')
if (!container) {
  throw new Error(
    'Root element not found! Make sure your public/index.html has <div id="root"></div>'
  )
}

const root = createRoot(container)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
