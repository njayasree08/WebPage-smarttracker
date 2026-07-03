import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Apply persisted theme class on load
try {
  const t = window.localStorage.getItem('expension_theme') || 'dark'
  if (t === 'light') document.documentElement.classList.add('light')
  else document.documentElement.classList.remove('light')
} catch (e) { /* ignore */ }

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
