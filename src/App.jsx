import React, { useEffect, useState } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { Zap } from 'lucide-react'

import Login     from './components/Login'
import Register  from './components/Register'
import Dashboard from './components/Dashboard'
import History   from './components/History'
import Analysis  from './components/Analysis'
import Settings  from './components/Settings'
import Trips     from './components/Trips'
import Support   from './components/Support'
import Layout    from './components/Layout'
import { useStore } from './store/useStore'

/* ── Protected route ────────────────────────── */
function ProtectedRoute({ children }) {
  const isLoggedIn = useStore(s => s.isLoggedIn)
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

/* ── Safe API fetch ─────────────────────────── */
async function apiFetch(url, options = {}) {
  let res
  try {
    res = await fetch(url, options)
  } catch {
    throw new Error('Server is offline. Please start the backend.')
  }
  const ct = res.headers.get('content-type') || ''
  if (!ct.includes('application/json')) {
    throw new Error('Server is offline. Please start the backend.')
  }
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Request failed.')
  return data
}

/* ── Auth screen ────────────────────────────── */
function AuthScreen({ mode }) {
  const navigate     = useNavigate()
  const login        = useStore(s => s.login)
  const fetchTx      = useStore(s => s.fetchTransactions)
  const fetchTrips   = useStore(s => s.fetchTrips)
  const setAuthError = useStore(s => s.setAuthError)
  const setAuthLoad  = useStore(s => s.setAuthLoading)
  const authError    = useStore(s => s.authError)
  const authLoading  = useStore(s => s.authLoading)

  const handleSubmit = async ({ name, email, password }) => {
    setAuthError('')
    setAuthLoad(true)
    try {
      const endpoint = mode === 'register' ? '/api/auth/signup' : '/api/auth/login'
      const payload  = mode === 'register' ? { name, email, password } : { email, password }
      const data = await apiFetch(endpoint, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      })
      login(data.user, data.token)
      await fetchTx()
      await fetchTrips()
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.')
    } finally {
      setAuthLoad(false)
    }
  }

  if (mode === 'register') {
    return (
      <Register
        onSubmit={handleSubmit}
        onSwitchToLogin={() => { setAuthError(''); navigate('/login') }}
        isLoading={authLoading}
        error={authError}
      />
    )
  }
  return (
    <Login
      onSubmit={handleSubmit}
      onSwitchToRegister={() => { setAuthError(''); navigate('/register') }}
      isLoading={authLoading}
      error={authError}
    />
  )
}

/* ── Loading splash ─────────────────────────── */
function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5"
      style={{ background: '#090b10' }}>
      <div className="relative">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#dcc87a,#f0d98a)' }}>
          <Zap size={24} color="#0b0d14" />
        </div>
        <div className="absolute -inset-2 rounded-2xl border-2 border-yellow-400/30 animate-ping" />
      </div>
      <p className="text-sm font-medium" style={{ color:'#6b5d38' }}>Loading your workspace…</p>
    </div>
  )
}

/* ── Routes ─────────────────────────────────── */
function AppRoutes() {
  const isLoggedIn  = useStore(s => s.isLoggedIn)
  const logout      = useStore(s => s.logout)
  const login       = useStore(s => s.login)
  const fetchTx     = useStore(s => s.fetchTransactions)
  const fetchTrips  = useStore(s => s.fetchTrips)
  const setAuthLoad = useStore(s => s.setAuthLoading)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const token = window.localStorage.getItem('expension_token')
    if (!token) { setReady(true); return }

    setAuthLoad(true)
    apiFetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(data => {
        login(data.user, token)
        return Promise.all([fetchTx(), fetchTrips()])
      })
      .catch(() => logout())
      .finally(() => { setAuthLoad(false); setReady(true) })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return <LoadingScreen />

  return (
    <Routes>
      <Route path="/login"    element={<AuthScreen mode="login"    />} />
      <Route path="/register" element={<AuthScreen mode="register" />} />

      <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/history"   element={<ProtectedRoute><Layout><History   /></Layout></ProtectedRoute>} />
      <Route path="/trips"     element={<ProtectedRoute><Layout><Trips     /></Layout></ProtectedRoute>} />
      <Route path="/analysis"  element={<ProtectedRoute><Layout><Analysis  /></Layout></ProtectedRoute>} />
      <Route path="/settings"  element={<ProtectedRoute><Layout><Settings  /></Layout></ProtectedRoute>} />
      <Route path="/support"   element={<ProtectedRoute><Layout><Support   /></Layout></ProtectedRoute>} />

      <Route path="/"  element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} />
      <Route path="*"  element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}

/* ── Root ───────────────────────────────────── */
export default function App() {
  return (
    <div style={{ minHeight: '100vh', background: '#0b0d14' }}>
      <BrowserRouter>
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
      </BrowserRouter>
    </div>
  )
}
