import React from 'react'
import Sidebar   from './ui/Sidebar'
import Topbar    from './ui/Topbar'
import MobileNav from './ui/MobileNav'

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar />
        <main className="page-scroll">
          <div style={{ maxWidth: 1280, margin: '0 auto' }} className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
