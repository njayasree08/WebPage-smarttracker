import React, { useState, useEffect } from 'react'
import {
  Plane, Building2, Car, Plus, X, MapPin, Calendar,
  Users, IndianRupee, CheckCircle2, AlertCircle, Trash2, ChevronDown
} from 'lucide-react'
import { formatCurrency, formatDate, getLocale } from '../utils/format'
import { useStore }  from '../store/useStore'

/* ── Status config ───────────────────────── */
const STATUS_MAP = {
  approved: { label:'Approved', color:'#16a34a', bg:'#166534' },
  pending:  { label:'Pending',  color:'#dc2626', bg:'#7f1d1d' },
  rejected: { label:'Rejected', color:'#f87171', bg:'rgba(239,68,68,0.15)' },
}

function StatusBadge({ status }) {
  const s = STATUS_MAP[status] ?? STATUS_MAP.pending
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 10px', borderRadius:99, fontSize:11, fontWeight:700, background:s.bg, color:s.color }}>
      {status==='approved' ? <CheckCircle2 size={11}/> : <AlertCircle size={11}/>}
      {s.label}
    </span>
  )
}

/* ── Trip card (left panel) ──────────────── */
function TripCard({ trip, active, onClick, currency, locale }) {
  const pct = trip.budget > 0 ? Math.min(100, (trip.spent / trip.budget) * 100) : 0
  return (
    <button onClick={onClick} className="w-full text-left rounded-2xl p-4 transition-all"
      style={{
        background: active ? 'rgba(220,200,122,0.08)' : 'rgba(255,255,255,0.03)',
        border: active ? '1px solid rgba(220,200,122,0.3)' : '1px solid rgba(255,255,255,0.07)',
      }}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div style={{ minWidth:0 }}>
          <p style={{ fontSize:13, fontWeight:600, color:'#dcc87a', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{trip.title}</p>
          <p style={{ fontSize:11, color:'#4a4228', marginTop:2, display:'flex', alignItems:'center', gap:4 }}>
            <Calendar size={10}/>{formatDate(trip.startDate, locale)} – {formatDate(trip.endDate, locale)}
          </p>
        </div>
        <StatusBadge status={trip.status}/>
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, marginBottom:5 }}>
        <span style={{ color:'#4a4228' }}>Spent</span>
        <span style={{ color:'#8a7d4d', fontWeight:500 }}>{formatCurrency(trip.spent, currency, locale)} / {formatCurrency(trip.budget, currency, locale)}</span>
      </div>
      <div style={{ height:5, borderRadius:99, overflow:'hidden', background:'rgba(255,255,255,0.07)' }}>
        <div style={{ height:'100%', borderRadius:99, width:`${pct}%`, background: pct>80?'#ef4444':pct>60?'#f59e0b':'#dcc87a', transition:'width 400ms' }}/>
      </div>
    </button>
  )
}

/* ── Add/Edit trip modal ─────────────────── */
const EMPTY_TRIP = {
  title:'', destination:'', start_date:'', end_date:'',
  status:'pending', budget:'', spent:'0', purpose:'', policy:'Standard', approver:'', notes:'',
}

function TripModal({ open, onClose, onSave, saving }) {
  const [form, setForm] = useState(EMPTY_TRIP)
  const [err,  setErr]  = useState('')

  useEffect(() => { if (open) { setForm(EMPTY_TRIP); setErr('') } }, [open])

  const set = (k,v) => { setErr(''); setForm(f=>({...f,[k]:v})) }
  const submit = async () => {
    if (!form.title.trim())      { setErr('Title is required.');       return }
    if (!form.destination.trim()){ setErr('Destination is required.'); return }
    if (!form.start_date)        { setErr('Start date is required.');  return }
    if (!form.end_date)          { setErr('End date is required.');    return }
    await onSave({ ...form, budget: Number(form.budget)||0, spent: Number(form.spent)||0 })
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background:'rgba(0,0,0,0.75)', backdropFilter:'blur(8px)' }}
      onClick={e=>{ if(e.target===e.currentTarget) onClose() }}>
      <div className="w-full sm:max-w-[520px] rounded-t-3xl sm:rounded-2xl overflow-hidden animate-slide-up"
        style={{ background:'#111520', border:'1px solid rgba(255,255,255,0.1)', boxShadow:'0 24px 80px rgba(0,0,0,0.6)' }}>
        <div className="flex items-center justify-between px-6 pt-5 pb-4"
          style={{ borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
          <h3 className="text-base font-semibold text-slate-100">New Trip</h3>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-200 transition-colors"><X size={15}/></button>
        </div>
        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {[
            { k:'title',       label:'Trip Title *',   placeholder:'e.g. Mumbai Client Visit', type:'text' },
            { k:'destination', label:'Destination *',  placeholder:'e.g. Mumbai',              type:'text' },
            { k:'purpose',     label:'Purpose',        placeholder:'e.g. Client Meeting',      type:'text' },
            { k:'approver',    label:'Approver',       placeholder:'e.g. Ramesh K.',           type:'text' },
            { k:'notes',       label:'Notes',          placeholder:'Any additional notes…',    type:'text' },
          ].map(({ k, label, placeholder, type }) => (
            <div key={k}>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{label}</label>
              <input type={type} value={form[k]} onChange={e=>set(k,e.target.value)}
                placeholder={placeholder} className="form-input"/>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Start Date *</label>
              <input type="date" value={form.start_date} onChange={e=>set('start_date',e.target.value)} className="form-input"/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">End Date *</label>
              <input type="date" value={form.end_date} onChange={e=>set('end_date',e.target.value)} className="form-input"/>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Budget (₹)</label>
              <input type="number" value={form.budget} onChange={e=>set('budget',e.target.value)} placeholder="0" min="0" className="form-input"/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Status</label>
              <div className="relative">
                <select value={form.status} onChange={e=>set('status',e.target.value)} className="form-input appearance-none pr-9">
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"/>
              </div>
            </div>
          </div>
          {err && (
            <div className="rounded-xl px-4 py-3 text-sm text-red-400 flex items-start gap-2"
              style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
              ⚠ {err}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3 px-6 pb-6 pt-2">
          <button onClick={onClose} className="btn-ghost flex-1 py-3">Cancel</button>
          <button onClick={submit} disabled={saving} className="btn-primary flex-[2] py-3">
            {saving ? <><span className="spinner"/> Saving…</> : 'Create Trip'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Delete confirm ───────────────────────── */
function DeleteDialog({ open, onCancel, onConfirm }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background:'rgba(0,0,0,0.75)', backdropFilter:'blur(8px)' }}>
      <div className="w-full max-w-sm rounded-2xl p-6 animate-slide-up"
        style={{ background:'#111520', border:'1px solid rgba(255,255,255,0.1)' }}>
        <h3 className="text-base font-semibold text-slate-100 mb-2">Delete Trip?</h3>
        <p className="text-sm text-slate-500 mb-6">This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-ghost flex-1 py-2.5">Cancel</button>
          <button onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-red-300 transition-colors"
            style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.25)' }}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

function Toast({ msg }) {
  if (!msg) return null
  return (
    <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] animate-slide-up">
      <div className="px-5 py-3 rounded-xl text-sm font-medium text-slate-100 shadow-2xl"
        style={{ background:'#1a2035', border:'1px solid rgba(255,255,255,0.12)' }}>
        {msg}
      </div>
    </div>
  )
}

/* ── Main component ───────────────────────── */
export default function Trips() {
  const trips       = useStore(s => s.trips)
  const tripsLoading= useStore(s => s.tripsLoading)
  const addTrip     = useStore(s => s.addTrip)
  const deleteTrip  = useStore(s => s.deleteTrip)
  const allowAddTrip = useStore(s => s.allowAddTrip)
  const language    = useStore(s => s.language)
  const currency    = useStore(s => s.currency)
  const locale      = getLocale(language)

  const [activeId,    setActiveId]    = useState(null)
  const [modalOpen,   setModalOpen]   = useState(false)
  const [saving,      setSaving]      = useState(false)
  const [delId,       setDelId]       = useState(null)
  const [toast,       setToast]       = useState('')

  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(''), 3000) }

  // Select first trip when list loads
  useEffect(() => {
    if (trips.length > 0 && !activeId) setActiveId(trips[0].id)
  }, [trips])

  const trip = trips.find(t => t.id === activeId) ?? trips[0] ?? null
  const pct  = trip && trip.budget > 0 ? Math.min(100, (trip.spent / trip.budget) * 100) : 0

  const handleAdd = async (form) => {
    setSaving(true)
    try {
      const created = await addTrip(form)
      setModalOpen(false); setActiveId(created.id)
      showToast('Trip created ✓')
    } catch (e) { showToast(`Error: ${e.message}`) }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try {
      await deleteTrip(delId)
      setDelId(null)
      setActiveId(trips.filter(t=>t.id!==delId)[0]?.id ?? null)
      showToast('Trip deleted.')
    } catch (e) { showToast(`Error: ${e.message}`) }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Trips</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your business and personal travel</p>
        </div>
        <button onClick={()=>setModalOpen(true)} disabled={!allowAddTrip} className="btn-primary px-4 py-2.5 text-sm"
          style={{ opacity: allowAddTrip ? 1 : 0.5, cursor: allowAddTrip ? 'pointer' : 'not-allowed' }}>
          <Plus size={15}/> New Trip
        </button>
      </div>

      {tripsLoading ? (
        <div className="flex items-center justify-center py-20" style={{ color:'#4a4228' }}>
          <span className="spinner" style={{ borderTopColor:'#dcc87a', borderColor:'rgba(220,200,122,0.2)', width:24, height:24 }}/>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[300px_1fr] gap-4">
          {/* Trip list */}
          <div className="space-y-2">
            {trips.map(t => (
              <TripCard key={t.id} trip={t} active={activeId===t.id} onClick={()=>setActiveId(t.id)} currency={currency} locale={locale} />
            ))}
            <button onClick={()=>setModalOpen(true)} disabled={!allowAddTrip}
              className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 text-sm transition-colors"
              style={{ border:'1px dashed rgba(220,200,122,0.15)', color:'#4a4228', background:'none', opacity: allowAddTrip ? 1 : 0.5, cursor: allowAddTrip ? 'pointer' : 'not-allowed' }}
              onMouseEnter={e=>{if(allowAddTrip){e.currentTarget.style.color='#8a7d4d';e.currentTarget.style.borderColor='rgba(220,200,122,0.25)'}}}
              onMouseLeave={e=>{if(allowAddTrip){e.currentTarget.style.color='#4a4228';e.currentTarget.style.borderColor='rgba(220,200,122,0.15)'}}}>
              <Plus size={15}/> Add new trip
            </button>
          </div>

          {/* Trip detail */}
          {trip ? (
            <div className="space-y-4">
              {/* Header card */}
              <div className="card p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <h2 style={{ fontSize:17, fontWeight:700, color:'#f0d98a' }}>{trip.title}</h2>
                      <StatusBadge status={trip.status}/>
                    </div>
                    <div className="flex items-center gap-4 text-xs" style={{ color:'#4a4228' }}>
                      <span className="flex items-center gap-1"><Calendar size={11}/>{trip.startDate} – {trip.endDate}</span>
                      {trip.destination && <span className="flex items-center gap-1"><MapPin size={11}/>{trip.destination}</span>}
                    </div>
                  </div>
                  <button onClick={()=>setDelId(trip.id)}
                    style={{ width:32, height:32, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', background:'none', border:'none', cursor:'pointer', color:'#4a4228', transition:'color 120ms,background 120ms', flexShrink:0 }}
                    onMouseEnter={e=>{e.currentTarget.style.color='#ef4444';e.currentTarget.style.background='rgba(239,68,68,0.1)'}}
                    onMouseLeave={e=>{e.currentTarget.style.color='#4a4228';e.currentTarget.style.background='none'}}>
                    <Trash2 size={15}/>
                  </button>
                </div>
                {/* Budget bar */}
                <div style={{ borderRadius:12, padding:'14px 16px', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center justify-between mb-2 text-xs">
                    <span style={{ color:'#4a4228', fontWeight:500 }}>Budget used</span>
                    <span style={{ fontWeight:700, color: pct>80?'#ef4444':pct>60?'#f59e0b':'#dcc87a' }}>{Math.round(pct)}%</span>
                  </div>
                  <div style={{ height:8, borderRadius:99, overflow:'hidden', marginBottom:8, background:'rgba(255,255,255,0.07)' }}>
                    <div style={{ height:'100%', borderRadius:99, width:`${pct}%`, background: pct>80?'#ef4444':pct>60?'#f59e0b':'#dcc87a' }}/>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span style={{ color:'#dcc87a', fontWeight:600 }}>{formatCurrency(trip.spent, currency, locale)} spent</span>
                    <span style={{ color:'#4a4228' }}>Budget: {formatCurrency(trip.budget, currency, locale)}</span>
                  </div>
                </div>
              </div>

              {/* Flight card */}
              <div className="card p-5">
                <div className="flex items-center gap-2.5 mb-4">
                  <div style={{ width:32, height:32, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(6,182,212,0.12)', border:'1px solid rgba(6,182,212,0.2)' }}>
                    <Plane size={14} style={{ color:'#06b6d4' }}/>
                  </div>
                  <h3 style={{ fontSize:13, fontWeight:600, color:'#dcc87a' }}>Flight Details</h3>
                </div>
                <div style={{ borderRadius:10, padding:'12px 14px', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center justify-between text-sm gap-4">
                    <div>
                      <p style={{ fontSize:10, color:'#4a4228', marginBottom:3 }}>FROM</p>
                      <p style={{ fontWeight:600, color:'#dcc87a' }}>{trip.destination ?? '—'}</p>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <div style={{ height:1, width:24, background:'rgba(255,255,255,0.1)' }}/>
                      <Plane size={12} style={{ color:'#06b6d4' }}/>
                      <div style={{ height:1, width:24, background:'rgba(255,255,255,0.1)' }}/>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <p style={{ fontSize:10, color:'#4a4228', marginBottom:3 }}>TO</p>
                      <p style={{ fontWeight:600, color:'#dcc87a' }}>{trip.destination ?? '—'}</p>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs mt-3" style={{ color:'#4a4228' }}>
                    <span>{trip.startDate}</span>
                    <span>Return: {trip.endDate}</span>
                  </div>
                </div>
              </div>

              {/* Hotel + Transfer */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="card p-5">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div style={{ width:32, height:32, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(139,92,246,0.12)', border:'1px solid rgba(139,92,246,0.2)' }}>
                      <Building2 size={14} style={{ color:'#a78bfa' }}/>
                    </div>
                    <h3 style={{ fontSize:13, fontWeight:600, color:'#dcc87a' }}>Hotel</h3>
                  </div>
                  <div style={{ borderRadius:10, padding:'12px 14px', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                    <p style={{ fontSize:12, color:'#4a4228', marginBottom:4 }}>{trip.startDate} – {trip.endDate}</p>
                    <p style={{ fontSize:13, fontWeight:600, color:'#dcc87a' }}>{trip.destination ?? '—'}</p>
                    {trip.notes && <p style={{ fontSize:11, color:'#4a4228', marginTop:4 }}>{trip.notes}</p>}
                  </div>
                </div>
                <div className="card p-5">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div style={{ width:32, height:32, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(16,185,129,0.12)', border:'1px solid rgba(16,185,129,0.2)' }}>
                      <Car size={14} style={{ color:'#34d399' }}/>
                    </div>
                    <h3 style={{ fontSize:13, fontWeight:600, color:'#dcc87a' }}>Transfer</h3>
                  </div>
                  <div style={{ borderRadius:10, padding:'12px 14px', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                    <p style={{ fontSize:13, color:'#8a7d4d' }}>Cab / transport to be arranged</p>
                  </div>
                </div>
              </div>

              {/* Metadata */}
              <div className="card p-5">
                <h3 style={{ fontSize:13, fontWeight:600, color:'#dcc87a', marginBottom:16 }}>Trip Details</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label:'Approved By', val: trip.approver || '—', icon: Users },
                    { label:'Policy',      val: trip.policy   || '—', icon: CheckCircle2 },
                    { label:'Purpose',     val: trip.purpose  || '—', icon: MapPin },
                    { label:'Budget',      val: formatCurrency(trip.budget, currency, locale), icon: IndianRupee },
                  ].map(({ label, val, icon:Icon }) => (
                    <div key={label}>
                      <p style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#4a4228', marginBottom:4, display:'flex', alignItems:'center', gap:4 }}>
                        <Icon size={10}/>{label}
                      </p>
                      <p style={{ fontSize:13, fontWeight:600, color:'#8a7d4d' }}>{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="card flex flex-col items-center justify-center py-20 gap-3">
              <Plane size={36} strokeWidth={1} style={{ color:'#4a4228' }}/>
              <p style={{ fontSize:14, color:'#4a4228' }}>No trips yet. Create your first trip.</p>
              <button onClick={()=>setModalOpen(true)} className="btn-primary px-4 py-2.5 text-sm mt-2">
                <Plus size={14}/> New Trip
              </button>
            </div>
          )}
        </div>
      )}

      <TripModal open={modalOpen} onClose={()=>setModalOpen(false)} onSave={handleAdd} saving={saving}/>
      <DeleteDialog open={Boolean(delId)} onCancel={()=>setDelId(null)} onConfirm={handleDelete}/>
      <Toast msg={toast}/>
    </div>
  )
}
