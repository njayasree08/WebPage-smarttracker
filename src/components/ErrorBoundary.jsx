import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, info: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    this.setState({ error, info })
    // log to console for debugging
    // eslint-disable-next-line no-console
    console.error('Unhandled render error:', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    const { error, info } = this.state
    return (
      <div style={{ minHeight: '100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:24, background:'#0b0d14', color:'#f0d98a' }}>
        <div style={{ maxWidth:980, width:'100%', background:'#111520', border:'1px solid rgba(220,200,122,0.12)', padding:24, borderRadius:12 }}>
          <h2 style={{ marginTop:0 }}>Something went wrong</h2>
          <p style={{ color:'#f87171', fontWeight:700 }}>{String(error && error.message)}</p>
          <details style={{ whiteSpace:'pre-wrap', marginTop:12, color:'#cbd5e1' }}>
            <summary style={{ cursor:'pointer', color:'#94a3b8' }}>Error details</summary>
            {info?.componentStack || (error && error.stack)}
          </details>
          <div style={{ marginTop:16, display:'flex', gap:8 }}>
            <button onClick={() => window.location.reload()} className="btn-primary">Reload</button>
            <button onClick={() => { localStorage.clear(); window.location.reload() }} className="btn-ghost">Clear localStorage & reload</button>
          </div>
        </div>
      </div>
    )
  }
}
