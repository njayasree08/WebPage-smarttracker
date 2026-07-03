import React from 'react'
import { LayoutDashboard, CreditCard, Plane, BarChart2, Settings } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'

const NAV = [
  { label:'Home',     icon:LayoutDashboard, path:'/dashboard' },
  { label:'Expenses', icon:CreditCard,      path:'/history'   },
  { label:'Trips',    icon:Plane,            path:'/trips'     },
  { label:'Analysis', icon:BarChart2,        path:'/analysis'  },
  { label:'Settings', icon:Settings,         path:'/settings'  },
]

export default function MobileNav() {
  const navigate = useNavigate()
  const location = useLocation()
  return (
    <nav className="mobile-nav">
      {NAV.map(({ label, icon:Icon, path }) => {
        const active = location.pathname === path
        return (
          <button key={path} onClick={() => navigate(path)}
            style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:3, padding:'6px 12px', borderRadius:12, border:'none', cursor:'pointer', background: active ? 'rgba(220,200,122,0.1)' : 'transparent', color: active ? '#dcc87a' : '#4a4228', transition:'all 150ms' }}>
            <Icon size={20} strokeWidth={active ? 2.2 : 1.8}/>
            <span style={{ fontSize:10, fontWeight:600 }}>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
