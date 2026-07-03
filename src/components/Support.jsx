import React, { useState } from 'react'
import { Mail, Phone, HelpCircle, MessageSquare, Send, ChevronDown, ChevronUp, CheckCircle } from 'lucide-react'
import { useStore } from '../store/useStore'

const FAQS = [
  {
    q: 'How do I add a new expense?',
    a: 'Click the "Add Transaction" button on the Dashboard or go to Expenses → Add New. Fill in the merchant name, amount, category, and date, then click Save.',
  },
  {
    q: 'How does the 70% spending alert work?',
    a: 'Expension tracks your monthly expenses against your income. When expenses cross 70% of your monthly income, you\'ll receive an alert banner on the Dashboard and a notification.',
  },
  {
    q: 'How do I set or change my monthly budget?',
    a: 'Go to Settings → Monthly Budget section. Enter your desired monthly budget amount in INR and click "Update Budget".',
  },
  {
    q: 'Can I edit or delete a transaction?',
    a: 'Yes! Navigate to the Expenses page. Each transaction has an Edit (pencil) and Delete (trash) button on the right side of the row.',
  },
  {
    q: 'Is my financial data secure?',
    a: 'All data is stored locally in an SQLite database on the server. Your passwords are hashed with bcrypt and never stored in plain text. JWT tokens secure every API call.',
  },
  {
    q: 'How do I create a new trip?',
    a: 'Go to the Trips section to view and manage your business or personal trips with full flight, hotel, and transfer details.',
  },
]

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="faq-item">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
      >
        <span className="text-sm font-semibold text-slate-200 pr-4">{q}</span>
        {open
          ? <ChevronUp size={15} className="text-cyan-400 shrink-0" />
          : <ChevronDown size={15} className="text-slate-500 shrink-0" />
        }
      </button>
      {open && (
        <div className="px-5 pb-4">
          <p className="text-sm text-slate-400 leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  )
}

export default function Support() {
  const user = useStore(s => s.user)
  const [form, setForm] = useState({ subject: '', message: '' })
  const [sending, setSending] = useState(false)
  const [sent,    setSent]    = useState(false)
  const [error,   setError]   = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.subject.trim()) { setError('Please enter a subject.'); return }
    if (!form.message.trim()) { setError('Please enter your message.'); return }
    setSending(true)
    setError('')
    await new Promise(r => setTimeout(r, 800))
    setSending(false)
    setSent(true)
    setForm({ subject: '', message: '' })
    setTimeout(() => setSent(false), 4000)
  }

  return (
    <div className="space-y-5">
      {/* header */}
      <div>
        <h1 className="text-xl font-bold text-slate-100">Support Center</h1>
        <p className="text-sm text-slate-500 mt-0.5">We're here to help — reach out anytime</p>
      </div>

      {/* contact cards */}
      <div className="grid sm:grid-cols-3 gap-3">
        {[
          { icon: Mail,       color: '#06b6d4', bg: 'rgba(6,182,212,0.1)',   border: 'rgba(6,182,212,0.2)',   label: 'Email Support',  sub: 'support@expension.app' },
          { icon: Phone,      color: '#10b981', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.2)',  label: 'Phone Support',  sub: '+91 98765 43210'      },
          { icon: HelpCircle, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.2)',  label: 'Help Docs',      sub: 'FAQs & user guides'   },
        ].map(({ icon: Icon, color, bg, border, label, sub }) => (
          <div key={label} className="card p-5 flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: bg, border: `1px solid ${border}` }}>
              <Icon size={18} style={{ color }} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200">{label}</p>
              <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* contact form + info */}
      <div className="grid lg:grid-cols-[1.6fr_0.8fr] gap-4">
        {/* form */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)' }}>
              <MessageSquare size={16} className="text-cyan-400" />
            </div>
            <h2 className="text-sm font-semibold text-slate-200">Send a Message</h2>
          </div>

          {sent ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <CheckCircle size={40} className="text-emerald-400" />
              <p className="text-base font-semibold text-slate-200">Message sent!</p>
              <p className="text-sm text-slate-500">We'll get back to you within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Your Name</label>
                <input type="text" value={user?.name ?? ''} disabled
                  className="form-input opacity-50 cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Subject</label>
                <input type="text" value={form.subject}
                  onChange={e => { setError(''); setForm(f => ({ ...f, subject: e.target.value })) }}
                  placeholder="e.g. Issue with transaction, Budget question…"
                  className="form-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Message</label>
                <textarea rows={6} value={form.message}
                  onChange={e => { setError(''); setForm(f => ({ ...f, message: e.target.value })) }}
                  placeholder="Describe your issue in detail…"
                  className="form-input resize-none" />
              </div>

              {error && (
                <div className="rounded-xl px-4 py-3 text-sm text-red-400 flex items-start gap-2"
                  style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
                  ⚠ {error}
                </div>
              )}

              <button type="submit" disabled={sending} className="btn-primary w-full py-3">
                {sending
                  ? <><span className="spinner" /> Sending…</>
                  : <><Send size={14} /> Submit Request</>
                }
              </button>
            </form>
          )}
        </div>

        {/* info panel */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-200 mb-5">Support Hours</h2>
          <div className="space-y-5">
            {[
              { label: 'Available',       val: 'Mon – Sat' },
              { label: 'Hours',           val: '9 AM – 6 PM IST' },
              { label: 'Response Time',   val: 'Within 24 hours' },
              { label: 'Priority Support',val: 'Premium Users' },
              { label: 'Email',           val: 'support@expension.app' },
            ].map(({ label, val }) => (
              <div key={label} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem' }}
                className="last:border-b-0 last:pb-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-1">{label}</p>
                <p className="text-sm font-medium text-slate-300">{val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <HelpCircle size={16} className="text-amber-400" />
          <h2 className="text-sm font-semibold text-slate-200">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-2">
          {FAQS.map(faq => <FaqItem key={faq.q} {...faq} />)}
        </div>
      </div>
    </div>
  )
}
