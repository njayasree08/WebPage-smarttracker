import React, { useState, useEffect } from 'react'
import { X, ChevronDown, IndianRupee, Calendar, Tag, FileText, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { useStore } from '../store/useStore'

const CATEGORIES = [
  'Food', 'Groceries', 'Travel', 'Fuel', 'Rent', 'Utilities',
  'Healthcare', 'Entertainment', 'Shopping', 'Subscriptions',
  'Freelance', 'Salary', 'Office', 'Education', 'Other',
]

const EMPTY = {
  merchant:    '',
  amount:      '',
  date:        new Date().toISOString().slice(0, 10),
  category:    'Food',
  type:        'expense',
  description: '',
}

export default function NewExpenseModal({ open, onClose, initialType = null }) {
  const addTransaction = useStore(s => s.addTransaction)
  const currency = useStore(s => s.currency)
  const [form,     setForm]     = useState(EMPTY)
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')
  const [success,  setSuccess]  = useState(false)

  /* reset on open */
  useEffect(() => {
    if (open) {
      const base = { ...EMPTY }
      if (initialType === 'income' || initialType === 'expense') base.type = initialType
      setForm(base)
      setError('')
      setSuccess(false)
    }
  }, [open, initialType])

  /* body scroll lock */
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else       document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const set = (key, val) => {
    setError('')
    setForm(f => ({ ...f, [key]: val }))
  }

  const validate = () => {
    if (!form.merchant.trim())          return 'Merchant / description is required.'
    if (!form.amount || +form.amount <= 0) return 'Enter a valid amount greater than ₹0.'
    if (!form.date)                     return 'Date is required.'
    return ''
  }

  const handleSave = async () => {
    const err = validate()
    if (err) { setError(err); return }
    setSaving(true)
    try {
      await addTransaction({
        merchant:    form.merchant.trim(),
        amount:      Number(form.amount),
        date:        form.date,
        category:    form.category,
        type:        form.type,
        description: form.description.trim(),
      })
      setSuccess(true)
      setTimeout(() => { setSuccess(false); onClose() }, 900)
    } catch (e) {
      setError(e.message || 'Failed to save transaction.')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full sm:max-w-[480px] rounded-t-3xl sm:rounded-2xl overflow-hidden animate-slide-up"
        style={{
          background: '#111520',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        }}
      >
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <h3 className="text-base font-semibold text-slate-100">{initialType ? (initialType === 'income' ? 'New Income' : 'New Expense') : 'New Transaction'}</h3>
          <button onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-200 hover:bg-white/8 transition-colors">
            <X size={15} />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="px-6 py-5 space-y-4 max-h-[80vh] overflow-y-auto">

          {/* Type toggle (hidden when opened for a specific type) */}
          { !initialType && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              {[
                { val: 'expense', label: 'Expense', Icon: ArrowDownCircle, active: 'bg-red-500/20 border-red-500/40 text-red-400', icon: 'text-red-400' },
                { val: 'income',  label: 'Income',  Icon: ArrowUpCircle,   active: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400', icon: 'text-emerald-400' },
              ].map(({ val, label, Icon, active, icon }) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => set('type', val)}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold border transition-all ${
                    form.type === val ? active : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}>
                  <Icon size={15} className={form.type === val ? icon : ''} />
                  {label}
                </button>
              ))}
            </div>
          )}

          {/* Merchant */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Merchant / Description *
            </label>
            <input
              type="text"
              value={form.merchant}
              onChange={e => set('merchant', e.target.value)}
              placeholder="e.g. Swiggy, Monthly Salary, Ola Cab"
              className="form-input"
            />
          </div>

          {/* Amount + Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Amount ({currency}) *
              </label>
              <div className="relative">
                  <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input
                  type="number"
                  value={form.amount}
                  onChange={e => set('amount', e.target.value)}
                    placeholder="0"
                  min="1"
                  className="form-input pl-8"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Date *
              </label>
              <div className="relative">
                <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input
                  type="date"
                  value={form.date}
                  onChange={e => set('date', e.target.value)}
                  className="form-input pl-8"
                />
              </div>
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Category
            </label>
            <div className="relative">
              <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              <select
                value={form.category}
                onChange={e => set('category', e.target.value)}
                className="form-input pl-8 pr-9 appearance-none"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Notes (optional)
            </label>
            <div className="relative">
              <FileText size={14} className="absolute left-3 top-3 text-slate-500 pointer-events-none" />
              <input
                type="text"
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="Add a note…"
                className="form-input pl-8"
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl px-4 py-3 text-sm text-red-400 flex items-start gap-2"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <span>⚠ {error}</span>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="flex items-center gap-3 px-6 pb-6 pt-2">
          <button onClick={onClose} className="btn-ghost flex-1 py-3">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || success}
            className="btn-primary flex-[2] py-3"
          >
            {success
              ? '✓ Saved!'
              : saving
                ? <><span className="spinner" /> Saving…</>
                : `Add ${form.type === 'income' ? 'Income' : 'Expense'}`
            }
          </button>
        </div>
      </div>
    </div>
  )
}
