import React, { useState, useRef, useEffect } from 'react'
import { Bell, Sun, Moon, X, Settings, LogOut, CheckCircle, Search } from 'lucide-react'
import { useStore }    from '../../store/useStore'
import { useNavigate, useLocation } from 'react-router-dom'

const PAGE_TITLES = {
  '/dashboard':'Dashboard', '/history':'Expenses', '/trips':'Trips',
  '/analysis':'Analysis',   '/settings':'Settings', '/support':'Support',
}

const iconBtn = {
  width:34, height:34, borderRadius:9, display:'flex', alignItems:'center', justifyContent:'center',
  background:'rgba(220,200,122,0.05)', border:'1px solid rgba(220,200,122,0.1)',
  cursor:'pointer', color:'#6b5d38', transition:'all 150ms', flexShrink:0,
}

export default function Topbar() {
  const navigate           = useNavigate()
  const location           = useLocation()
  const user                   = useStore(s => s.user)
  const notifications          = useStore(s => s.notifications)
  const notificationsEnabled   = useStore(s => s.notificationsEnabled)
  const clearNotifications     = useStore(s => s.clearNotifications)
  const setNotificationsEnabled= useStore(s => s.setNotificationsEnabled)
  const toggleTheme            = useStore(s => s.toggleTheme)
  const theme                  = useStore(s => s.theme)
  const logout                 = useStore(s => s.logout)
  const language               = useStore(s => s.language)
  const currency               = useStore(s => s.currency)
  const setLanguage            = useStore(s => s.setLanguage)
  const setCurrency            = useStore(s => s.setCurrency)

  const [notifOpen,   setNotifOpen]   = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const notifRef   = useRef(null)
  const profileRef = useRef(null)

  const initial   = user?.name?.[0]?.toUpperCase() ?? 'U'
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Expension'
  const unread    = notifications.length

  useEffect(() => {
    const close = (e) => {
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const dropdownStyle = {
    position:'absolute', right:0, top:44, zIndex:50,
    background:'#0e1018', border:'1px solid rgba(220,200,122,0.15)',
    borderRadius:14, padding:12, boxShadow:'0 20px 60px rgba(0,0,0,0.55)',
    animation:'slideUp 0.2s ease-out',
  }

  return (
    <header className="topbar">
      <div style={{ display:'flex', alignItems:'center', gap:16 }}>
        <h2 style={{ fontSize:15, fontWeight:700, color:'#dcc87a', whiteSpace:'nowrap' }}>{pageTitle}</h2>
      </div>

      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        {/* Language selector */}
        <select value={language} onChange={e=>setLanguage(e.target.value)} className="form-input" style={{ width:120, padding:'8px 10px' }}>
          <option>English</option>
          <option>Hindi</option>
          <option>Tamil</option>
          <option>Telugu</option>
          <option>Kannada</option>
          <option>Malayalam</option>
        </select>

        {/* Currency selector */}
        <select value={currency} onChange={e=>setCurrency(e.target.value)} className="form-input" style={{ width:110, padding:'8px 10px' }}>
          <option value="INR">INR (₹)</option>
          <option value="USD">USD ($)</option>
          <option value="EUR">EUR (€)</option>
          <option value="GBP">GBP (£)</option>
        </select>
        {/* Theme */}
        <button onClick={toggleTheme} style={iconBtn} aria-label="Toggle theme"
          onMouseEnter={e=>e.currentTarget.style.color='#dcc87a'}
          onMouseLeave={e=>e.currentTarget.style.color='#6b5d38'}>
          {theme === 'dark' ? <Sun size={15}/> : <Moon size={15}/>}
        </button>

        {/* Notifications */}
        <div ref={notifRef} style={{ position:'relative' }}>
          <button onClick={()=>{ setNotifOpen(p=>!p); setProfileOpen(false) }} style={{ ...iconBtn, position:'relative' }}
            onMouseEnter={e=>e.currentTarget.style.color='#dcc87a'}
            onMouseLeave={e=>e.currentTarget.style.color='#6b5d38'}>
            <Bell size={15}/>
            {unread > 0 && (
              <span style={{ position:'absolute', top:-4, right:-4, width:16, height:16, borderRadius:'50%', background:'#ef4444', color:'#fff', fontSize:9, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center' }}>
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          {notifOpen && (
            <div style={{ ...dropdownStyle, width:296 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
                <span style={{ fontSize:13, fontWeight:600, color:'#dcc87a' }}>Notifications</span>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <label style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#94a3b8' }}>
                    <input type="checkbox" checked={notificationsEnabled} onChange={e => setNotificationsEnabled(e.target.checked)}
                      style={{ accentColor:'#dcc87a' }} />
                    Enabled
                  </label>
                  {unread > 0 && notificationsEnabled && <button onClick={()=>{ clearNotifications(); setNotifOpen(false) }} style={{ fontSize:11, color:'#dcc87a', cursor:'pointer', background:'none', border:'none', fontWeight:600 }}>Clear all</button>}
                  <button onClick={()=>setNotifOpen(false)} style={{ background:'none', border:'none', color:'#4a4228', cursor:'pointer', display:'flex' }}><X size={13}/></button>
                </div>
              </div>
              {(!notificationsEnabled || unread === 0) ? (
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:'16px 0', gap:8 }}>
                  <CheckCircle size={24} color={notificationsEnabled ? '#22c55e' : '#64748b'} style={{ opacity:0.6 }}/>
                  <p style={{ fontSize:12, color:'#4a4228' }}>
                    {notificationsEnabled ? 'All caught up!' : 'Notifications are disabled.'}
                  </p>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:8, maxHeight:220, overflowY:'auto' }}>
                  {notifications.map(n => (
                    <div key={n.id} style={{ padding:'10px 12px', borderRadius:10, background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)' }}>
                      <p style={{ fontSize:12, fontWeight:600, color:'#f59e0b', marginBottom:3 }}>{n.title}</p>
                      <p style={{ fontSize:11, color:'#8a7d4d', lineHeight:1.5 }}>{n.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile */}
        <div ref={profileRef} style={{ position:'relative', marginLeft:4 }}>
          <button onClick={()=>{ setProfileOpen(p=>!p); setNotifOpen(false) }}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'4px 8px', borderRadius:10, cursor:'pointer', background:'none', border:'none', transition:'background 150ms' }}
            onMouseEnter={e=>e.currentTarget.style.background='rgba(220,200,122,0.06)'}
            onMouseLeave={e=>e.currentTarget.style.background='none'}>
            <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#dcc87a,#f0d98a)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:'#0b0d14', flexShrink:0 }}>
              {initial}
            </div>
            <span style={{ fontSize:13, fontWeight:500, color:'#dcc87a', maxWidth:100, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.name ?? 'User'}
            </span>
          </button>
          {profileOpen && (
            <div style={{ ...dropdownStyle, width:196 }}>
              <div style={{ padding:'6px 10px 12px', borderBottom:'1px solid rgba(220,200,122,0.08)', marginBottom:6 }}>
                <p style={{ fontSize:13, fontWeight:600, color:'#dcc87a', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user?.name}</p>
                <p style={{ fontSize:11, color:'#4a4228', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginTop:2 }}>{user?.email}</p>
              </div>
              {[
                { label:'Settings', icon:Settings, color:'#8a7d4d', onClick:()=>{ navigate('/settings'); setProfileOpen(false) } },
                { label:'Logout',   icon:LogOut,   color:'#ef4444',  onClick:()=>{ logout(); navigate('/login',{replace:true}) } },
              ].map(({ label, icon:Icon, color, onClick }) => (
                <button key={label} onClick={onClick}
                  style={{ display:'flex', alignItems:'center', gap:8, width:'100%', padding:'9px 10px', borderRadius:8, fontSize:13, color, background:'none', border:'none', cursor:'pointer', transition:'background 150ms' }}
                  onMouseEnter={e=>e.currentTarget.style.background='rgba(220,200,122,0.06)'}
                  onMouseLeave={e=>e.currentTarget.style.background='none'}>
                  <Icon size={13}/>{label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
