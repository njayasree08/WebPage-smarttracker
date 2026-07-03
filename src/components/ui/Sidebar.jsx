import React from 'react'
import { LayoutDashboard, CreditCard, Plane, BarChart2, Settings, Headphones, LogOut, Zap, ChevronRight } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '../../store/useStore'

const NAV = [
  { label:'Dashboard', icon:LayoutDashboard, path:'/dashboard' },
  { label:'Expenses',  icon:CreditCard,      path:'/history'   },
  { label:'Trips',     icon:Plane,            path:'/trips'     },
  { label:'Analysis',  icon:BarChart2,        path:'/analysis'  },
  { label:'Settings',  icon:Settings,         path:'/settings'  },
  { label:'Support',   icon:Headphones,       path:'/support'   },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const logout   = useStore(s => s.logout)
  const user     = useStore(s => s.user)
  const isActive = p => location.pathname === p
  const initial  = user?.name?.[0]?.toUpperCase() ?? 'U'
  const handleLogout = () => { logout(); navigate('/login', { replace:true }) }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ display:'flex', alignItems:'center', gap:10, padding:'2px 4px 22px' }}>
        <div style={{ width:34, height:34, borderRadius:11, background:'linear-gradient(135deg,#dcc87a,#f0d98a)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 4px 14px rgba(220,200,122,0.28)' }}>
          <Zap size={16} color="#0b0d14"/>
        </div>
        <span className="logo-text">EXPENSION</span>
      </div>

      {/* User chip */}
      <div style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:11, marginBottom:18, background:'rgba(220,200,122,0.05)', border:'1px solid rgba(220,200,122,0.12)' }}>
        <div style={{ width:34, height:34, borderRadius:'50%', background:'linear-gradient(135deg,#dcc87a,#f0d98a)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700, color:'#0b0d14', flexShrink:0 }}>
          {initial}
        </div>
        <div style={{ minWidth:0 }}>
          <p style={{ fontSize:13, fontWeight:600, color:'#dcc87a', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', lineHeight:1.3 }}>{user?.name ?? 'User'}</p>
          <p style={{ fontSize:11, color:'#4a4228', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', lineHeight:1.3 }}>{user?.email ?? ''}</p>
        </div>
      </div>

      <p className="section-label">Navigation</p>

      <nav style={{ display:'flex', flexDirection:'column', gap:2, flex:1 }}>
        {NAV.map(({ label, icon:Icon, path }) => (
          <button key={path} onClick={() => navigate(path)} className={`nav-item${isActive(path) ? ' active' : ''}`}>
            <Icon size={16} style={{ flexShrink:0 }}/>
            <span style={{ flex:1 }}>{label}</span>
            {isActive(path) && <ChevronRight size={13} style={{ opacity:0.5, flexShrink:0 }}/>}
          </button>
        ))}
      </nav>

      <div style={{ borderTop:'1px solid rgba(220,200,122,0.08)', paddingTop:10, marginTop:8 }}>
        <button onClick={handleLogout} className="nav-item" style={{ color:'#ef4444', width:'100%' }}>
          <LogOut size={15} style={{ flexShrink:0 }}/><span>Logout</span>
        </button>
      </div>
    </aside>
  )
}
