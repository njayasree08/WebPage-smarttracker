import React, { useState } from 'react'
import { Mail, Lock, Eye, EyeOff, ArrowRight, Zap } from 'lucide-react'

export default function Login({ onSubmit, onSwitchToRegister, isLoading = false, error = '' }) {
  const [show,     setShow]     = useState(false)
  const [form,     setForm]     = useState({ email: '', password: '' })
  const [localErr, setLocalErr] = useState('')

  const validate = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email address.'
    if (form.password.length < 8) return 'Password must be at least 8 characters.'
    return ''
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const err = validate()
    setLocalErr(err)
    if (!err) onSubmit({ email: form.email.trim().toLowerCase(), password: form.password })
  }

  const displayErr = localErr || error

  return (
    <div className="auth-bg">
      {/* ambient blobs */}
      <div style={{ position:'fixed', inset:0, overflow:'hidden', pointerEvents:'none' }} aria-hidden>
        <div style={{ position:'absolute', top:-160, left:-160, width:540, height:540, borderRadius:'50%', background:'radial-gradient(circle, rgba(220,200,122,0.15) 0%, transparent 70%)' }}/>
        <div style={{ position:'absolute', bottom:-140, right:-140, width:460, height:460, borderRadius:'50%', background:'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)' }}/>
      </div>

      <div className="auth-card">
        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:32 }}>
          <div style={{ width:40, height:40, borderRadius:12, background:'linear-gradient(135deg,#dcc87a,#f0d98a)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 4px 18px rgba(220,200,122,0.35)' }}>
            <Zap size={20} color="#0b0d14" />
          </div>
          <span className="logo-text" style={{ fontSize:18 }}>EXPENSION</span>
        </div>

        <h2 style={{ fontSize:26, fontWeight:800, color:'#f0d98a', marginBottom:6 }}>Welcome back</h2>
        <p style={{ fontSize:14, color:'#6b5d38', marginBottom:32 }}>Sign in to your account to continue</p>

        <form onSubmit={handleSubmit} noValidate style={{ display:'flex', flexDirection:'column', gap:18 }}>

          {/* Email */}
          <div>
            <label style={{ display:'block', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#8a7d4d', marginBottom:8 }}>
              Email Address
            </label>
            <div style={{ position:'relative' }}>
              <Mail size={14} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'#6b5d38', pointerEvents:'none' }}/>
              <input
                type="email"
                value={form.email}
                onChange={e => { setLocalErr(''); setForm(f => ({ ...f, email: e.target.value })) }}
                placeholder="you@gmail.com"
                autoComplete="email"
                className="form-input"
                style={{ paddingLeft: 40 }}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={{ display:'block', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#8a7d4d', marginBottom:8 }}>
              Password
            </label>
            <div style={{ position:'relative' }}>
              <Lock size={14} style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'#6b5d38', pointerEvents:'none' }}/>
              <input
                type={show ? 'text' : 'password'}
                value={form.password}
                onChange={e => { setLocalErr(''); setForm(f => ({ ...f, password: e.target.value })) }}
                placeholder="Min. 8 characters"
                autoComplete="current-password"
                className="form-input"
                style={{ paddingLeft:40, paddingRight:44 }}
              />
              <button type="button" onClick={() => setShow(s => !s)}
                style={{ position:'absolute', right:13, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#6b5d38', display:'flex', alignItems:'center', padding:0 }}
                aria-label="Toggle password visibility">
                {show ? <EyeOff size={15}/> : <Eye size={15}/>}
              </button>
            </div>
          </div>

          {/* Error */}
          {displayErr && (
            <div style={{ borderRadius:10, padding:'12px 14px', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.22)', display:'flex', alignItems:'flex-start', gap:8, fontSize:13, color:'#f87171' }}>
              <span style={{ flexShrink:0 }}>⚠</span>
              <span>{displayErr}</span>
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={isLoading} className="btn-primary" style={{ width:'100%', padding:'13px 24px', fontSize:15, marginTop:4 }}>
            {isLoading
              ? <><span className="spinner" style={{ borderTopColor:'#0b0d14', borderColor:'rgba(11,13,20,0.3)' }}/> Signing in…</>
              : <><span>Sign In</span><ArrowRight size={16}/></>
            }
          </button>
        </form>

        <div style={{ height:1, background:'rgba(220,200,122,0.1)', margin:'28px 0' }}/>

        <p style={{ textAlign:'center', fontSize:14, color:'#6b5d38' }}>
          Don't have an account?{' '}
          <button type="button" onClick={onSwitchToRegister}
            style={{ background:'none', border:'none', cursor:'pointer', color:'#dcc87a', fontWeight:700, fontSize:14 }}>
            Create one →
          </button>
        </p>
      </div>
    </div>
  )
}
