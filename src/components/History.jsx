import React, { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, Search, ChevronDown, X, ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { useStore }  from '../store/useStore'
import { formatCurrency, getLocale, formatDate } from '../utils/format'

const CATEGORIES = [
  'Food','Groceries','Travel','Fuel','Rent','Utilities','Healthcare',
  'Entertainment','Shopping','Subscriptions','Freelance','Salary','Office','Education','Other',
]

const CURRENCIES = [
  { code:'INR', symbol:'₹',     label:'INR ₹'    },
  { code:'USD', symbol:'$',     label:'USD $'    },
  { code:'EUR', symbol:'€',     label:'EUR €'    },
  { code:'GBP', symbol:'£',     label:'GBP £'    },
  { code:'AED', symbol:'د.إ',   label:'AED د.إ'  },
  { code:'SGD', symbol:'S$',    label:'SGD S$'   },
  { code:'JPY', symbol:'¥',     label:'JPY ¥'    },
  { code:'CAD', symbol:'C$',    label:'CAD C$'   },
]

const EMPTY_FORM = {
  merchant: '', amount: '', date: new Date().toISOString().slice(0, 10),
  category: 'Food', type: 'expense', currency: 'INR', description: '',
}

function getCurrencySymbol(code) {
  return CURRENCIES.find(c => c.code === code)?.symbol ?? code
}

/* ── Transaction form modal ───────────────── */
function TxModal({ open, onClose, onSave, initial, saving }) {
  const [form, setForm] = useState(initial ?? EMPTY_FORM)
  const [err,  setErr]  = useState('')

  React.useEffect(() => {
    if (open) { setForm(initial ?? EMPTY_FORM); setErr('') }
  }, [open, initial])

  const set = (k, v) => { setErr(''); setForm(f => ({ ...f, [k]: v })) }

  const submit = async () => {
    if (!form.merchant.trim())           { setErr('Merchant is required.');     return }
    if (!form.amount || +form.amount <= 0) { setErr('Enter a valid amount.'); return }
    if (!form.date)                      { setErr('Date is required.');         return }
    setErr('')
    await onSave({ ...form, amount: Number(form.amount) })
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background:'rgba(0,0,0,0.75)', backdropFilter:'blur(8px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full sm:max-w-[500px] rounded-t-3xl sm:rounded-2xl overflow-hidden animate-slide-up"
        style={{ background:'#111520', border:'1px solid rgba(255,255,255,0.1)', boxShadow:'0 24px 80px rgba(0,0,0,0.6)' }}>

        <div className="flex items-center justify-between px-6 pt-5 pb-4"
          style={{ borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
          <h3 className="text-base font-semibold text-slate-100">
            {initial ? 'Edit Transaction' : 'New Transaction'}
          </h3>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-200 transition-colors">
            <X size={15}/>
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">

          {/* type toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl"
            style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)' }}>
            {[
              { val:'expense', label:'Expense', Icon:ArrowDownCircle, sel:'bg-red-500/20 border-red-500/40 text-red-400' },
              { val:'income',  label:'Income',  Icon:ArrowUpCircle,   sel:'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' },
            ].map(({ val, label, Icon, sel }) => (
              <button key={val} type="button" onClick={() => set('type', val)}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold border transition-all ${
                  form.type === val ? sel : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}>
                <Icon size={14}/> {label}
              </button>
            ))}
          </div>

          {/* merchant */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Merchant / Description *</label>
            <input type="text" value={form.merchant} onChange={e => set('merchant', e.target.value)}
              placeholder="e.g. Swiggy, Rent, Salary" className="form-input"/>
          </div>

          {/* amount + currency */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Amount *</label>
              <input type="number" value={form.amount} onChange={e => set('amount', e.target.value)}
                placeholder="0" min="1" className="form-input"/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Currency</label>
              <div className="relative">
                <select value={form.currency} onChange={e => set('currency', e.target.value)}
                  className="form-input appearance-none pr-9">
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"/>
              </div>
            </div>
          </div>

          {/* date */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Date *</label>
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} className="form-input"/>
          </div>

          {/* category */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Category</label>
            <div className="relative">
              <select value={form.category} onChange={e => set('category', e.target.value)}
                className="form-input appearance-none pr-9">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"/>
            </div>
          </div>

          {/* notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Notes (optional)</label>
            <input type="text" value={form.description} onChange={e => set('description', e.target.value)}
              placeholder="Add a note…" className="form-input"/>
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
            {saving ? <><span className="spinner"/> Saving…</> : (initial ? 'Update' : 'Add Transaction')}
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
        style={{ background:'#111520', border:'1px solid rgba(255,255,255,0.1)', boxShadow:'0 24px 80px rgba(0,0,0,0.6)' }}>
        <h3 className="text-base font-semibold text-slate-100 mb-2">Delete Transaction?</h3>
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

/* ── Main ─────────────────────────────────── */
export default function History() {
  const transactions      = useStore(s => s.transactions)
  const addTransaction    = useStore(s => s.addTransaction)
  const updateTransaction = useStore(s => s.updateTransaction)
  const deleteTransaction = useStore(s => s.deleteTransaction)

  const [modalOpen,  setModalOpen]  = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [saving,     setSaving]     = useState(false)
  const allowAddIncome = useStore(s => s.allowAddIncome)
  const allowAddExpense = useStore(s => s.allowAddExpense)
  const language = useStore(s => s.language)
  const currency = useStore(s => s.currency)
  const locale = getLocale(language)
  const [delId,      setDelId]      = useState(null)
  const [query,      setQuery]      = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [catFilter,  setCatFilter]  = useState('all')
  const [toast,      setToast]      = useState('')
  const [loadingSample, setLoadingSample] = useState(false)
  const fetchTx = useStore(s => s.fetchTransactions)
  const fetchTrips = useStore(s => s.fetchTrips)

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const loadSampleData = async () => {
    setLoadingSample(true)
    try {
      await Promise.all([fetchTx(), fetchTrips()])
      showToast('Sample data loaded.')
    } catch (e) {
      showToast(`Error loading sample data.`)
    } finally {
      setLoadingSample(false)
    }
  }

  const filtered = useMemo(() => transactions.filter(t => {
    const q  = query.toLowerCase()
    const mq = !q || t.merchant.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || (t.description||'').toLowerCase().includes(q)
    const mt = typeFilter === 'all' || t.type === typeFilter
    const mc = catFilter  === 'all' || t.category === catFilter
    return mq && mt && mc
  }), [transactions, query, typeFilter, catFilter])

  const summary = useMemo(() => {
    const inc = filtered.filter(t=>t.type==='income' ).reduce((s,t)=>s+(+t.amount),0)
    const exp = filtered.filter(t=>t.type==='expense').reduce((s,t)=>s+(+t.amount),0)
    return { inc, exp, net: inc-exp }
  }, [filtered])

  const allCats = useMemo(() => [...new Set(transactions.map(t=>t.category))].sort(), [transactions])

  const handleSave = async (form) => {
    setSaving(true)
    try {
      if (editTarget) {
        await updateTransaction(editTarget.id, form)
        showToast('Transaction updated ✓')
      } else {
        await addTransaction(form)
        showToast('Transaction added ✓')
      }
      setModalOpen(false); setEditTarget(null)
    } catch (e) { showToast(`Error: ${e.message}`) }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    try {
      await deleteTransaction(delId); setDelId(null); showToast('Deleted.')
    } catch (e) { showToast(`Error: ${e.message}`) }
  }

  return (
    <div className="space-y-5">

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Transactions</h1>
          <p className="text-sm text-slate-500 mt-0.5">{transactions.length} total records</p>
        </div>
        <button onClick={() => { setEditTarget(null); setModalOpen(true) }}
          disabled={!allowAddIncome && !allowAddExpense}
          className="btn-primary shrink-0 px-4 py-2.5 text-sm"
          style={{ opacity: (!allowAddIncome && !allowAddExpense) ? 0.5 : 1, cursor: (!allowAddIncome && !allowAddExpense) ? 'not-allowed' : 'pointer' }}>
          <Plus size={14}/> Add New
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label:'Income',   val:summary.inc, color:'#22c55e', bg:'rgba(34,197,94,0.08)',   bd:'rgba(34,197,94,0.18)'   },
          { label:'Expenses', val:summary.exp, color:'#ef4444', bg:'rgba(239,68,68,0.08)',   bd:'rgba(239,68,68,0.18)'   },
          { label:'Net',      val:summary.net, color:summary.net>=0?'#3b82f6':'#f97316', bg:summary.net>=0?'rgba(59,130,246,0.08)':'rgba(249,115,22,0.08)', bd:summary.net>=0?'rgba(59,130,246,0.18)':'rgba(249,115,22,0.18)' },
        ].map(({ label, val, color, bg, bd }) => (
          <div key={label} className="p-4 rounded-xl text-center" style={{ background:bg, border:`1px solid ${bd}` }}>
            <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color:'#4a4228' }}>{label}</p>
            <p className="text-base font-bold" style={{ color }}>{formatCurrency(val, currency, locale)}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[180px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"/>
          <input type="text" value={query} onChange={e=>setQuery(e.target.value)}
            placeholder="Search transactions…" className="form-input pl-9 py-2 text-sm"/>
        </div>
        <div className="relative min-w-[120px]">
          <select value={typeFilter} onChange={e=>setTypeFilter(e.target.value)}
            className="form-input py-2 text-sm appearance-none pr-8 w-full">
            <option value="all">All Types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"/>
        </div>
        <div className="relative min-w-[140px]">
          <select value={catFilter} onChange={e=>setCatFilter(e.target.value)}
            className="form-input py-2 text-sm appearance-none pr-8 w-full">
            <option value="all">All Categories</option>
            {allCats.map(c=><option key={c} value={c}>{c}</option>)}
          </select>
          <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"/>
        </div>
        {(query||typeFilter!=='all'||catFilter!=='all') && (
          <button onClick={()=>{ setQuery('');setTypeFilter('all');setCatFilter('all') }}
            className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1">
            <X size={12}/> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden" style={{ padding:0 }}>
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-600" style={{ padding:'64px 24px' }}>
            <Search size={32} strokeWidth={1} className="mx-auto mb-3 opacity-50"/>
            <p className="font-medium text-slate-500">No transactions found</p>
            <p className="text-sm text-slate-600 mt-1">Try adjusting filters or add a new transaction</p>
            {transactions.length === 0 && typeFilter === 'all' && catFilter === 'all' && !query && (
              <button onClick={loadSampleData}
                disabled={loadingSample}
                className="mt-4 rounded-xl border border-slate-300 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60">
                {loadingSample ? 'Loading sample data…' : 'Load sample data'}
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" style={{ borderCollapse:'collapse', fontSize:13 }}>
              <thead>
                <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)', background:'rgba(255,255,255,0.02)' }}>
                  {['Merchant','Category','Date','Notes','Amount',''].map(h => (
                    <th key={h} style={{ padding:'12px 16px', textAlign: h===''||h==='Amount' ? 'right' : 'left', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'#4a4228', whiteSpace:'nowrap' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => {
                  const sym = getCurrencySymbol(t.currency || 'INR')
                  return (
                    <tr key={t.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)', transition:'background 120ms' }}
                      onMouseEnter={e=>e.currentTarget.style.background='rgba(220,200,122,0.03)'}
                      onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                      <td style={{ padding:'13px 16px' }}>
                        <div className="flex items-center gap-2.5">
                          <span style={{ width:6, height:6, borderRadius:'50%', flexShrink:0, background:t.type==='income'?'#22c55e':'#ef4444' }}/>
                          <span style={{ fontWeight:500, color:'#dcc87a', maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', display:'block' }}>{t.merchant}</span>
                        </div>
                      </td>
                      <td style={{ padding:'13px 16px' }}>
                        <span style={{ display:'inline-flex', alignItems:'center', padding:'3px 10px', borderRadius:99, fontSize:11, fontWeight:700, background:'rgba(255,255,255,0.06)', color:'#94a3b8' }}>
                          {t.category}
                        </span>
                      </td>
                      <td style={{ padding:'13px 16px', color:'#4a4228', whiteSpace:'nowrap', fontSize:12 }}>{formatDate(t.date, locale)}</td>
                      <td style={{ padding:'13px 16px', color:'#4a4228', fontSize:12, maxWidth:140, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {t.description || '—'}
                      </td>
                      <td style={{ padding:'13px 16px', fontWeight:700, whiteSpace:'nowrap', textAlign:'right', color:t.type==='income'?'#22c55e':'#ef4444' }}>
                        {t.type==='income'?'+':'−'}{formatCurrency(t.amount, t.currency || currency, locale)}
                      </td>
                      <td style={{ padding:'13px 16px' }}>
                        <div className="flex justify-end items-center gap-1">
                          <button onClick={() => { setEditTarget(t); setModalOpen(true) }}
                            style={{ width:28, height:28, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', background:'none', border:'none', cursor:'pointer', color:'#4a4228', transition:'color 120ms,background 120ms' }}
                            onMouseEnter={e=>{ e.currentTarget.style.color='#06b6d4'; e.currentTarget.style.background='rgba(6,182,212,0.1)' }}
                            onMouseLeave={e=>{ e.currentTarget.style.color='#4a4228'; e.currentTarget.style.background='none' }}>
                            <Pencil size={13}/>
                          </button>
                          <button onClick={() => setDelId(t.id)}
                            style={{ width:28, height:28, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', background:'none', border:'none', cursor:'pointer', color:'#4a4228', transition:'color 120ms,background 120ms' }}
                            onMouseEnter={e=>{ e.currentTarget.style.color='#ef4444'; e.currentTarget.style.background='rgba(239,68,68,0.1)' }}
                            onMouseLeave={e=>{ e.currentTarget.style.color='#4a4228'; e.currentTarget.style.background='none' }}>
                            <Trash2 size={13}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div style={{ padding:'10px 16px', fontSize:11, color:'#4a4228', borderTop:'1px solid rgba(255,255,255,0.04)' }}>
              Showing {filtered.length} of {transactions.length} transactions
            </div>
          </div>
        )}
      </div>

      <TxModal open={modalOpen} onClose={()=>{ setModalOpen(false); setEditTarget(null) }}
        onSave={handleSave} initial={editTarget} saving={saving}/>
      <DeleteDialog open={Boolean(delId)} onCancel={()=>setDelId(null)} onConfirm={handleDelete}/>
      <Toast msg={toast}/>
    </div>
  )
}
