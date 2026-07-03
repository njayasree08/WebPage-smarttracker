import React, { useState } from 'react'
import {
  User, Mail, Phone, Lock, Bell, Shield, Save,
  Eye, EyeOff, Sun, Moon, IndianRupee, CheckCircle, Palette
} from 'lucide-react'
import { useStore } from '../store/useStore'

const CURRENCIES = [
  { code:'INR', label:'Indian Rupee (₹)' },
  { code:'USD', label:'US Dollar ($)'   },
  { code:'EUR', label:'Euro (€)'        },
  { code:'GBP', label:'British Pound (£)'},
  { code:'AED', label:'UAE Dirham (د.إ)'},
  { code:'SGD', label:'Singapore Dollar (S$)'},
  { code:'JPY', label:'Japanese Yen (¥)'},
  { code:'CAD', label:'Canadian Dollar (C$)'},
]

const LANGUAGES = [
  'English','Hindi','Tamil','Telugu','Kannada','Malayalam',
]

function Section({ icon:Icon, title, color, children }) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-5"
        style={{ borderBottom:'1px solid rgba(255,255,255,0.06)', paddingBottom:'1rem' }}>
        <div style={{ width:36, height:36, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', background:color+'18' }}>
          <Icon size={15} style={{ color }}/>
        </div>
        <h2 style={{ fontSize:13, fontWeight:600, color:'#dcc87a' }}>{title}</h2>
      </div>
      {children}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display:'block', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#4a4228', marginBottom:8 }}>{label}</label>
      {children}
    </div>
  )
}

function Toast({ msg, type = 'success' }) {
  if (!msg) return null
  return (
    <div className="fixed bottom-24 md:bottom-6 right-6 z-[60] animate-slide-up">
      <div style={{ display:'flex', alignItems:'center', gap:8, padding:'12px 16px', borderRadius:12, fontSize:13, fontWeight:500, boxShadow:'0 8px 32px rgba(0,0,0,0.5)',
        background: type==='success'?'rgba(16,185,129,0.15)':'rgba(239,68,68,0.12)',
        border: `1px solid ${type==='success'?'rgba(16,185,129,0.3)':'rgba(239,68,68,0.25)'}`,
        color: type==='success'?'#34d399':'#f87171' }}>
        {type==='success'?<CheckCircle size={15}/>:'⚠'} {msg}
      </div>
    </div>
  )
}

export default function Settings() {
  const user = useStore(s => s.user)
  const theme = useStore(s => s.theme)
  const language = useStore(s => s.language)
  const currency = useStore(s => s.currency)
  const budget = useStore(s => s.budget)
  const allowAddIncome = useStore(s => s.allowAddIncome)
  const allowAddExpense = useStore(s => s.allowAddExpense)
  const allowAddTrip = useStore(s => s.allowAddTrip)
  const notificationsEnabled = useStore(s => s.notificationsEnabled)
  const toggleTheme = useStore(s => s.toggleTheme)
  const setLanguage = useStore(s => s.setLanguage)
  const setCurrency = useStore(s => s.setCurrency)
  const setBudget = useStore(s => s.setBudget)
  const setAllowAddIncome = useStore(s => s.setAllowAddIncome)
  const setAllowAddExpense = useStore(s => s.setAllowAddExpense)
  const setAllowAddTrip = useStore(s => s.setAllowAddTrip)
  const setNotificationsEnabled = useStore(s => s.setNotificationsEnabled)
  const loadSampleData = useStore(s => s.loadSampleData)
  const clearAppData = useStore(s => s.clearAppData)

  const [localBudget, setLocalBudget] = useState(budget)
  const [toast, setToast] = useState('')

  const saveBudget = () => {
    setBudget(Number(localBudget) || 0)
    setToast('Budget updated')
    setTimeout(() => setToast(''), 2200)
  }

  const downloadDB = async () => {
    try {
      const token = window.localStorage.getItem('expension_token')
      const res = await fetch('/api/db/download', { headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) throw new Error('Failed to download DB')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'expense-tracker.db'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      setToast('Database downloaded')
      setTimeout(() => setToast(''), 2200)
    } catch (e) {
      setToast('Download failed')
      setTimeout(() => setToast(''), 2200)
    }
  }

  const downloadEmptyDB = async () => {
    try {
      const token = window.localStorage.getItem('expension_token')
      const res = await fetch('/api/db/download-empty', { headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) throw new Error('Failed to download cleared DB')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'expense-tracker-empty.db'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      setToast('Cleared database downloaded')
      setTimeout(() => setToast(''), 2200)
    } catch (e) {
      setToast('Download failed')
      setTimeout(() => setToast(''), 2200)
    }
  }

  const handleLoadSampleData = async () => {
    try {
      await loadSampleData()
      setToast('Sample data loaded')
    } catch (e) {
      setToast('Failed to load sample data')
    } finally {
      setTimeout(() => setToast(''), 2200)
    }
  }

  const handleClearAppData = () => {
    if (!window.confirm('Clear all local app data and reset settings? You will be signed out.')) return
    clearAppData()
    window.location.reload()
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your account, preferences and application settings</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Section icon={User} title="Profile" color="#06b6d4">
          <Field label="Full name">
            <input className="form-input" value={user?.name ?? ''} disabled />
          </Field>
          <Field label="Email">
            <input className="form-input" value={user?.email ?? ''} disabled />
          </Field>
        </Section>

        <Section icon={Palette} title="Appearance & Theme" color="#f59e0b">
          <Field label="Current theme">
            <div style={{ display:'flex', gap:8, alignItems:'center' }}>
              <button onClick={toggleTheme} className="btn-ghost">Toggle Theme ({theme})</button>
            </div>
          </Field>
          <Field label="Language">
            <select value={language} onChange={e=>setLanguage(e.target.value)} className="form-input">
              {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </Field>
          <Field label="Currency">
            <select value={currency} onChange={e=>setCurrency(e.target.value)} className="form-input">
              {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>
          </Field>
        </Section>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Section icon={Shield} title="Access Controls" color="#8b5cf6">
          <Field label="Allow Add Income">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={allowAddIncome} onChange={e=>setAllowAddIncome(e.target.checked)} className="form-checkbox" />
              <span className="text-sm text-slate-200">Enable adding income transactions</span>
            </label>
          </Field>
          <Field label="Allow Add Expense">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={allowAddExpense} onChange={e=>setAllowAddExpense(e.target.checked)} className="form-checkbox" />
              <span className="text-sm text-slate-200">Enable adding expense transactions</span>
            </label>
          </Field>
          <Field label="Allow Add Trip">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={allowAddTrip} onChange={e=>setAllowAddTrip(e.target.checked)} className="form-checkbox" />
              <span className="text-sm text-slate-200">Enable creating trips</span>
            </label>
          </Field>
          <Field label="Notifications">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={notificationsEnabled} onChange={e=>setNotificationsEnabled(e.target.checked)} className="form-checkbox" />
              <span className="text-sm text-slate-200">Enable notification alerts</span>
            </label>
          </Field>
          <Field label="Quick grant">
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              <button onClick={() => { setAllowAddIncome(true); setAllowAddExpense(true); setAllowAddTrip(true); setToast('All add permissions enabled'); setTimeout(()=>setToast(''),2200) }} className="btn-primary">Enable All</button>
              <button onClick={() => { setAllowAddIncome(false); setAllowAddExpense(false); setAllowAddTrip(false); setToast('All add permissions disabled'); setTimeout(()=>setToast(''),2200) }} className="btn-ghost">Disable All</button>
            </div>
            <p className="text-xs text-slate-500 mt-2">Quickly grant or revoke add permissions for Income, Expense and Trips.</p>
          </Field>
        </Section>

        <Section icon={Shield} title="Data & Export" color="#16a34a">
          <Field label="Download database">
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={downloadDB} className="btn-ghost">Download SQLite DB</button>
              <button onClick={downloadEmptyDB} className="btn-ghost">Download Cleared DB</button>
            </div>
            <p className="text-xs text-slate-500 mt-2">You can download the SQLite file for backup or inspection.</p>
          </Field>
          <Field label="Reset app data">
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              <button onClick={handleClearAppData} className="btn-ghost">Clear All Data</button>
            </div>
            <p className="text-xs text-slate-500 mt-2">Wipes local state, settings, and signs you out.</p>
          </Field>
          <Field label="Sample data">
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              <button onClick={handleLoadSampleData} className="btn-primary">Load sample data</button>
            </div>
            <p className="text-xs text-slate-500 mt-2">Load sample transactions and trips immediately.</p>
          </Field>
        </Section>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Section icon={IndianRupee} title="Monthly Budget" color="#16a34a">
          <Field label="Budget (default)">
            <div style={{ display:'flex', gap:8 }}>
              <input value={localBudget} onChange={e=>setLocalBudget(e.target.value)} className="form-input" />
              <button onClick={saveBudget} className="btn-primary">Save</button>
            </div>
            <p className="text-xs text-slate-500 mt-2">Used by spending alerts and projections</p>
          </Field>
        </Section>
      </div>

      <Toast msg={toast} />
    </div>
  )
}
