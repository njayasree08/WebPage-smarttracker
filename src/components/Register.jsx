import React, { useState } from 'react'
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, Zap, CheckCircle } from 'lucide-react'

export default function Register({ onSubmit, onSwitchToLogin, isLoading = false, error = '' }) {
  const [show,     setShow]     = useState(false)
  const [form,     setForm]     = useState({ name:'', email:'', password:'', confirm:'' })
  const [localErr, setLocalErr] = useState('')

  const validate = () => {
    if (form.name.trim().length < 2)                     return 'Name must be at least 2 characters.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email address.'
    if (form.password.length < 8)                        return 'Password must be at least 8 characters.'
    if (form.password !== form.confirm)                  return 'Passwords do not match.'
    return ''
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const err = validate()
    setLocalErr(err)
    if (!err) onSubmit({ name: form.name.trim(), email: form.email.trim().toLowerCase(), password: form.password })
  }

  const strength = (() => {
    const p = form.password; if (!p) return 0
    let s = 0
    if (p.length >= 8)           s++
    if (/[A-Z]/.test(p))         s++
    if (/[0-9]/.test(p))         s++
    if (/[^a-zA-Z0-9]/.test(p))  s++
    return s
  })()
  const strLabel = ['','Weak','Fair','Good','Strong'][strength]
  const strColor = ['','#ef4444','#f59e0b','#dcc87a','#22c55e'][strength]

  const displayErr = localErr || error

  const LabelStyle = { display:'block', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#8a7d4d', marginBottom:8 }
  const IconStyle  = { position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', color:'#6b5d38', pointerEvents:'none' }

  return (
    <div className="auth-bg">
      <div style={{ position:'fixed', inset:0, overflow:'hidden', pointerEvents:'none' }} aria-hidden>
        <div style={{ position:'absolute', top:-160, right:-160, width:540, height:540, borderRadius:'50%', background:'radial-gradient(circle, rgba(220,200,122,0.13) 0%, transparent 70%)' }}/>
        <div style={{ position:'absolute', bottom:-140, left:-140, width:460, height:460, borderRadius:'50%', background:'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)' }}/>
      </div>

      <div className="auth-card">
        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:32 }}>
          <div style={{ width:40, height:40, borderRadius:12, background:'linear-gradient(135deg,#dcc87a,#f0d98a)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 4px 18px rgba(220,200,122,0.35)' }}>
            <Zap size={20} color="#0b0d14"/>
          </div>
          <span className="logo-text" style={{ fontSize:18 }}>EXPENSION</span>
        </div>

        <h2 style={{ fontSize:26, fontWeight:800, color:'#f0d98a', marginBottom:6 }}>Create account</h2>
        <p style={{ fontSize:14, color:'#6b5d38', marginBottom:32 }}>Start managing your finances today</p>

        <form onSubmit={handleSubmit} noValidate style={{ display:'flex', flexDirection:'column', gap:16 }}>

          {/* Name */}
          <div>
            <label style={LabelStyle}>Full Name</label>
            <div style={{ position:'relative' }}>
              <User size={14} style={IconStyle}/>
              <input type="text" value={form.name}
                onChange={e=>{ setLocalErr(''); setForm(f=>({...f,name:e.target.value})) }}
                placeholder="Your full name" autoComplete="name"
                className="form-input" style={{ paddingLeft:40 }}/>
            </div>
          </div>

          {/* Email */}
          <div>
            <label style={LabelStyle}>Email Address</label>
            <div style={{ position:'relative' }}>
              <Mail size={14} style={IconStyle}/>
              <input type="email" value={form.email}
                onChange={e=>{ setLocalErr(''); setForm(f=>({...f,email:e.target.value})) }}
                placeholder="you@gmail.com" autoComplete="email"
                className="form-input" style={{ paddingLeft:40 }}/>
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={LabelStyle}>Password</label>
            <div style={{ position:'relative' }}>
              <Lock size={14} style={IconStyle}/>
              <input type={show?'text':'password'} value={form.password}
                onChange={e=>{ setLocalErr(''); setForm(f=>({...f,password:e.target.value})) }}
                placeholder="Min. 8 characters" autoComplete="new-password"
                className="form-input" style={{ paddingLeft:40, paddingRight:44 }}/>
              <button type="button" onClick={()=>setShow(s=>!s)}
                style={{ position:'absolute', right:13, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#6b5d38', display:'flex', alignItems:'center', padding:0 }}
                aria-label="Toggle visibility">
                {show ? <EyeOff size={15}/> : <Eye size={15}/>}
              </button>
            </div>
            {form.password && (
              <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:8 }}>
                <div style={{ display:'flex', gap:4, flex:1 }}>
                  {[1,2,3,4].map(n => (
                    <div key={n} style={{ height:4, flex:1, borderRadius:99, background: n<=strength ? strColor : 'rgba(255,255,255,0.1)', transition:'background 200ms' }}/>
                  ))}
                </div>
                <span style={{ fontSize:11, fontWeight:600, color:strColor, minWidth:36 }}>{strLabel}</span>
              </div>
            )}
          </div>

          {/* Confirm */}
          <div>
            <label style={LabelStyle}>Confirm Password</label>
            <div style={{ position:'relative' }}>
              <Lock size={14} style={IconStyle}/>
              <input type={show?'text':'password'} value={form.confirm}
                onChange={e=>{ setLocalErr(''); setForm(f=>({...f,confirm:e.target.value})) }}
                placeholder="Repeat password" autoComplete="new-password"
                className="form-input" style={{ paddingLeft:40, paddingRight:44 }}/>
              {form.confirm && form.password === form.confirm && (
                <CheckCircle size={15} style={{ position:'absolute', right:13, top:'50%', transform:'translateY(-50%)', color:'#22c55e' }}/>
              )}
            </div>
          </div>

          {/* Error */}
          {displayErr && (
            <div style={{ borderRadius:10, padding:'12px 14px', background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.22)', display:'flex', alignItems:'flex-start', gap:8, fontSize:13, color:'#f87171' }}>
              <span style={{ flexShrink:0 }}>⚠</span><span>{displayErr}</span>
            </div>
          )}

          <button type="submit" disabled={isLoading} className="btn-primary" style={{ width:'100%', padding:'13px 24px', fontSize:15, marginTop:4 }}>
            {isLoading
              ? <><span className="spinner" style={{ borderTopColor:'#0b0d14', borderColor:'rgba(11,13,20,0.3)' }}/> Creating…</>
              : <><span>Create Account</span><ArrowRight size={16}/></>
            }
          </button>
        </form>

        <div style={{ height:1, background:'rgba(220,200,122,0.1)', margin:'28px 0' }}/>

        <p style={{ textAlign:'center', fontSize:14, color:'#6b5d38' }}>
          Already have an account?{' '}
          <button type="button" onClick={onSwitchToLogin}
            style={{ background:'none', border:'none', cursor:'pointer', color:'#dcc87a', fontWeight:700, fontSize:14 }}>
            Sign in →
          </button>
        </p>
      </div>
    </div>
  )
}
