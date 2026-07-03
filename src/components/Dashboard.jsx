import React, { useState, useMemo } from 'react'
import {
  TrendingUp, TrendingDown, Wallet, AlertTriangle, PlusCircle,
  ArrowUpRight, ArrowDownRight, BarChart2, FileText, Plus, Receipt,
  Zap, Plane
} from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, PieChart, Pie, Cell, Legend
} from 'recharts'
import { useStore }    from '../store/useStore'
import { formatCurrency, formatDate, getLocale } from '../utils/format'
import NewExpenseModal from './NewExpenseModal'
import { useNavigate } from 'react-router-dom'

const PIE_COLORS = ['#dcc87a','#06b6d4','#8b5cf6','#22c55e','#ef4444','#f59e0b','#ec4899','#f97316','#a78bfa','#34d399']
const MONTH_ABBR = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function ChartTip({ active, payload, label, currency, locale }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#0e1018', border:'1px solid rgba(220,200,122,0.15)', borderRadius:10, padding:'10px 14px', fontSize:12 }}>
      {label && <p style={{ fontWeight:600, color:'#8a7d4d', marginBottom:6 }}>{label}</p>}
      {payload.map(p => (
        <p key={p.name} style={{ display:'flex', alignItems:'center', gap:6, marginBottom:3 }}>
          <span style={{ width:8, height:8, borderRadius:'50%', background:p.color, flexShrink:0 }}/>
          <span style={{ color:'#6b5d38' }}>{p.name}:</span>
          <span style={{ fontWeight:600, color:p.color }}>{formatCurrency(p.value, currency, locale)}</span>
        </p>
      ))}
    </div>
  )
}

function PieTip({ active, payload, currency, locale }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div style={{ background:'#0e1018', border:'1px solid rgba(220,200,122,0.15)', borderRadius:10, padding:'10px 14px', fontSize:12 }}>
      <p style={{ fontWeight:600, color:d.payload?.fill || '#8a7d4d', marginBottom:6 }}>{d.name}</p>
      <p style={{ color:'#dcc87a' }}>{formatCurrency(d.value, currency, locale)}</p>
      <p style={{ color:'#6b5d38', marginTop:2 }}>{d.payload?.percent ?? ''}%</p>
    </div>
  )
}

function StatCard({ label, value, sub, icon:Icon, color, bg, up }) {
  return (
    <div className="stat-card">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'#4a4228' }}>{label}</span>
        <span style={{ width:36, height:36, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', background:bg, flexShrink:0 }}>
          <Icon size={16} style={{ color }}/>
        </span>
      </div>
      <p style={{ fontSize:22, fontWeight:800, color:'#f0d98a', lineHeight:1.1 }}>{value}</p>
      {sub && (
        <div style={{ display:'flex', alignItems:'center', gap:4, fontSize:11, fontWeight:500, color: up ? '#22c55e' : '#4a4228' }}>
          {up ? <ArrowUpRight size={12}/> : <ArrowDownRight size={12}/>}{sub}
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const [modalOpen, setModalOpen] = useState(false)
  const [modalType, setModalType] = useState(null) // 'income' | 'expense' | null
  const transactions = useStore(s => s.transactions)
  const trips        = useStore(s => s.trips)
  const fetchTx      = useStore(s => s.fetchTransactions)
  const fetchTrips   = useStore(s => s.fetchTrips)
  const budget       = useStore(s => s.budget)
  const user         = useStore(s => s.user)
  const allowAddIncome  = useStore(s => s.allowAddIncome)
  const allowAddExpense = useStore(s => s.allowAddExpense)
  const allowAddTrip    = useStore(s => s.allowAddTrip)
  const language     = useStore(s => s.language)
  const currency     = useStore(s => s.currency)
  const navigate     = useNavigate()
  const [loadingSample, setLoadingSample] = useState(false)

  const locale = getLocale(language)
  const hasTransactionAccess = allowAddIncome || allowAddExpense
  const loadSampleData = async () => {
    setLoadingSample(true)
    await Promise.all([fetchTx(), fetchTrips()])
    setLoadingSample(false)
  }

  const now   = new Date()
  const curMo = now.toISOString().slice(0, 7)

  const data = useMemo(() => {
    const expenses   = transactions.filter(t => t.type === 'expense')
    const incomes    = transactions.filter(t => t.type === 'income')
    const moExp      = expenses.filter(t => t.date?.startsWith(curMo))
    const moInc      = incomes.filter( t => t.date?.startsWith(curMo))
    const totalExp   = expenses.reduce((s,t) => s + (+t.amount), 0)
    const totalInc   = incomes .reduce((s,t) => s + (+t.amount), 0)
    const moExpTotal = moExp.reduce(   (s,t) => s + (+t.amount), 0)
    const moIncTotal = moInc.reduce(   (s,t) => s + (+t.amount), 0)

    const catMap = {}
    expenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + (+t.amount) })
    const totalCat = Object.values(catMap).reduce((s,v)=>s+v,0)
    const pieData  = Object.entries(catMap).sort((a,b)=>b[1]-a[1])
      .map(([name,value],i) => ({ name, value, fill:PIE_COLORS[i%PIE_COLORS.length], percent:totalCat>0?Math.round(value/totalCat*100):0 }))

    const trend = Array.from({ length:6 }).map((_,i) => {
      const d = new Date(now); d.setDate(1); d.setMonth(d.getMonth()-(5-i))
      const key = d.toISOString().slice(0,7)
      return {
        month: MONTH_ABBR[d.getMonth()],
        Income:  transactions.filter(t=>t.type==='income'  &&t.date?.startsWith(key)).reduce((s,t)=>s+(+t.amount),0),
        Expense: transactions.filter(t=>t.type==='expense' &&t.date?.startsWith(key)).reduce((s,t)=>s+(+t.amount),0),
      }
    })

    const incomeBase = moIncTotal || budget
    const spendRatio = incomeBase > 0 ? moExpTotal / incomeBase : 0
    return { totalExp, totalInc, moExpTotal, moIncTotal, pieData, trend, spendRatio, showAlert: spendRatio > 0.7, topCat: pieData[0] ?? null }
  }, [transactions, budget, curMo])

  const recent       = transactions.slice(0, 8)
  const pendingTrips = trips.filter(t => t.status === 'pending').length

  const S = { fontSize:14, fontWeight:700, color:'#dcc87a', margin:0 }

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#f0d98a', margin:0 }}>Dashboard</h1>
          <p style={{ fontSize:13, color:'#6b5d38', marginTop:4 }}>
            Welcome back, <span style={{ color:'#dcc87a', fontWeight:600 }}>{user?.name ?? 'User'}</span>
          </p>
        </div>
        <button onClick={() => { setModalType(null); setModalOpen(true) }} disabled={!hasTransactionAccess} className="btn-primary" style={{ padding:'11px 20px', fontSize:13, opacity: hasTransactionAccess ? 1 : 0.45, cursor: hasTransactionAccess ? 'pointer' : 'not-allowed' }}>
          <PlusCircle size={15}/> Add Transaction
        </button>
      </div>

      {/* Alert */}
      {data.showAlert && (
        <div style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'14px 18px', borderRadius:14, background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
          <AlertTriangle size={17} style={{ color:'#f87171', flexShrink:0, marginTop:1 }}/>
          <p style={{ fontSize:13, color:'#f87171', lineHeight:1.6 }}>
            <strong>Spending Alert — </strong>Monthly expenses at <strong>{Math.round(data.spendRatio*100)}%</strong> of income
            ({formatCurrency(data.moExpTotal, currency, locale)} of {formatCurrency(data.moIncTotal || budget, currency, locale)}).
          </p>
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:14 }}>
        <StatCard label="Total Income"   value={formatCurrency(data.totalInc, currency, locale)}               icon={TrendingUp}   color="#22c55e" bg="rgba(34,197,94,0.12)"   sub="All time" up/>
        <StatCard label="Total Expenses" value={formatCurrency(data.totalExp, currency, locale)}               icon={TrendingDown} color="#ef4444" bg="rgba(239,68,68,0.12)"   sub="All time"/>
        <StatCard label="Net Balance"    value={formatCurrency(data.totalInc-data.totalExp, currency, locale)} icon={Wallet}
          color={data.totalInc>=data.totalExp?'#dcc87a':'#f97316'}
          bg={data.totalInc>=data.totalExp?'rgba(220,200,122,0.12)':'rgba(249,115,22,0.12)'}
          sub="Income − Expenses" up={data.totalInc>=data.totalExp}/>
        <StatCard label="This Month"     value={formatCurrency(data.moExpTotal, currency, locale)}             icon={Receipt} color="#8b5cf6" bg="rgba(139,92,246,0.12)" sub={`of ${formatCurrency(data.moIncTotal||budget, currency, locale)}`}/>
      </div>

      {/* Pending Tasks + Smart Insights */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:16 }}>

        {/* Pending Tasks */}
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
            <AlertTriangle size={15} style={{ color:'#f59e0b' }}/>
            <h2 style={S}>Pending Tasks</h2>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {[
              { label:'Pending trip approvals', val: pendingTrips,                                  color:'#f59e0b', icon: Plane },
              { label:'Unreported expenses',     val: transactions.filter(t=>!t.description && t.type==='expense').length, color:'#ef4444', icon: Receipt },
              { label:'Total trips this period', val: trips.length,                                 color:'#dcc87a', icon: Plane },
            ].map(({ label, val, color, icon: Icon }) => (
              <div key={label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 14px', borderRadius:10, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <Icon size={13} style={{ color, flexShrink:0 }}/>
                  <span style={{ fontSize:13, color:'#8a7d4d' }}>{label}</span>
                </div>
                <span style={{ fontSize:15, fontWeight:700, color }}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Smart Insights */}
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
            <Zap size={15} style={{ color:'#dcc87a' }}/>
            <h2 style={S}>Smart Insights</h2>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {[
              { title:'Top Category', col:'#dcc87a', bg:'rgba(220,200,122,0.06)', bd:'rgba(220,200,122,0.14)',
                val: data.topCat?.name ?? '—', sub: data.topCat ? `${formatCurrency(data.topCat.value, currency, locale)} · ${data.topCat.percent}%` : 'No data yet' },
              { title:'Monthly Budget', col:'#06b6d4', bg:'rgba(6,182,212,0.06)', bd:'rgba(6,182,212,0.16)',
                val: formatCurrency(data.moExpTotal, currency, locale), sub:`${Math.round((data.moExpTotal/budget)*100)}% of ${formatCurrency(budget, currency, locale)}`, bar:true },
              { title:'Net This Month', col:'#22c55e', bg:'rgba(34,197,94,0.06)', bd:'rgba(34,197,94,0.16)',
                val: formatCurrency(data.moIncTotal-data.moExpTotal, currency, locale), sub:`Income: ${formatCurrency(data.moIncTotal, currency, locale)}`,
                valColor: data.moIncTotal-data.moExpTotal>=0?'#22c55e':'#f87171' },
            ].map(({ title, col, bg, bd, val, sub, bar, valColor }) => (
              <div key={title} style={{ borderRadius:12, padding:'12px 14px', background:bg, border:`1px solid ${bd}` }}>
                <p style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:col, marginBottom:6 }}>{title}</p>
                <p style={{ fontSize:16, fontWeight:800, color: valColor ?? '#f0d98a', marginBottom:4 }}>{val}</p>
                {bar && (
                  <div style={{ height:4, borderRadius:99, background:'rgba(255,255,255,0.08)', overflow:'hidden', marginBottom:4 }}>
                    <div style={{ height:'100%', borderRadius:99, width:`${Math.min(100,(data.moExpTotal/budget)*100)}%`, background:data.spendRatio>0.7?'#ef4444':data.spendRatio>0.5?'#f59e0b':'#dcc87a', transition:'width 400ms' }}/>
                  </div>
                )}
                <p style={{ fontSize:11, color:'#4a4228' }}>{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:16 }}>
        <div className="card">
          <h3 style={{ ...S, marginBottom:16 }}>Monthly Report (Last 6 Months)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.trend} barCategoryGap="28%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false}/>
              <XAxis dataKey="month" tick={{ fontSize:11, fill:'#4a4228' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:10, fill:'#4a4228' }} axisLine={false} tickLine={false}
                tickFormatter={v => formatCurrency(v, currency, locale)} width={46}/>
              <Tooltip content={<ChartTip currency={currency} locale={locale}/>} cursor={{ fill:'rgba(255,255,255,0.03)' }}/>
              <Legend wrapperStyle={{ fontSize:11, color:'#6b5d38', paddingTop:8 }}/>
              <Bar dataKey="Income"  fill="#22c55e" radius={[4,4,0,0]} maxBarSize={28}/>
              <Bar dataKey="Expense" fill="#ef4444" radius={[4,4,0,0]} maxBarSize={28}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ ...S, marginBottom:16 }}>Spending by Category</h3>
          {data.pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={data.pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={85} paddingAngle={3}>
                  {data.pieData.map((e,i) => <Cell key={i} fill={e.fill}/>)}
                </Pie>
                <Tooltip content={<PieTip currency={currency} locale={locale}/>}/>
                <Legend wrapperStyle={{ fontSize:11, color:'#6b5d38', paddingTop:8 }}/>
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height:220, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8, color:'#4a4228' }}>
              <BarChart2 size={32} strokeWidth={1}/><p style={{ fontSize:13 }}>Add expenses to see breakdown</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Access + Recent Expenses */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))', gap:16 }}>
        <div className="card">
          <h3 style={{ ...S, marginBottom:14 }}>Quick Access</h3>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {[
              { label:'+ New Expense',  icon:PlusCircle,  color:'rgba(239,68,68,0.14)',   ic:'#f87171', onClick:allowAddExpense ? ()=>{ setModalType('expense'); setModalOpen(true) } : undefined, disabled: !allowAddExpense },
              { label:'+ Add Income',   icon:TrendingUp,  color:'rgba(34,197,94,0.14)',   ic:'#22c55e', onClick:allowAddIncome ? ()=>{ setModalType('income'); setModalOpen(true) } : undefined, disabled: !allowAddIncome },
              { label:'+ Create Report',icon:FileText,    color:'rgba(220,200,122,0.12)', ic:'#dcc87a', onClick:()=>navigate('/analysis') },
              { label:'+ Create Trip',  icon:Plane,       color:'rgba(139,92,246,0.14)',  ic:'#a78bfa', onClick:allowAddTrip ? ()=>navigate('/trips') : undefined, disabled: !allowAddTrip },
            ].map(({ label, icon:Icon, color, ic, onClick, disabled }) => (
              <button key={label} onClick={onClick} disabled={disabled} className="quick-btn" style={{ opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}>
                <span style={{ width:28, height:28, borderRadius:8, background:color, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Icon size={13} style={{ color:ic }}/>
                </span>
                <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
            <h3 style={S}>Recent Expenses</h3>
            <button onClick={()=>navigate('/history')} style={{ fontSize:12, color:'#dcc87a', background:'none', border:'none', cursor:'pointer', fontWeight:600 }}>View all →</button>
          </div>
          {recent.length === 0 ? (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:150, gap:10, color:'#4a4228' }}>
              <Plus size={24} strokeWidth={1}/>
              <p style={{ fontSize:13 }}>No transactions yet</p>
              <button onClick={loadSampleData}
                disabled={loadingSample}
                style={{ padding:'10px 16px', borderRadius:12, border:'1px solid rgba(255,255,255,0.12)', background:loadingSample?'rgba(255,255,255,0.08)':'rgba(220,200,122,0.12)', color:'#f0d98a', cursor:loadingSample?'not-allowed':'pointer', fontWeight:700 }}>
                {loadingSample ? 'Loading sample data…' : 'Load sample data'}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                <thead>
                  <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                    {['Merchant','Category','Date','Amount'].map(h => (
                      <th key={h} style={{ padding:'6px 10px', textAlign:'left', fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'#4a4228', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.map(t => (
                    <tr key={t.id} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding:'8px 10px', color:'#dcc87a', maxWidth:120, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontWeight:500 }}>{t.merchant}</td>
                      <td style={{ padding:'8px 10px', color:'#6b5d38' }}>{t.category}</td>
                      <td style={{ padding:'8px 10px', color:'#4a4228', whiteSpace:'nowrap' }}>{formatDate(t.date, locale)}</td>
                      <td style={{ padding:'8px 10px', fontWeight:700, color:t.type==='income'?'#22c55e':'#ef4444', whiteSpace:'nowrap', textAlign:'right' }}>
                        {t.type==='income'?'+':'−'}{formatCurrency(t.amount, t.currency || currency, locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <NewExpenseModal open={modalOpen} initialType={modalType} onClose={()=>{ setModalOpen(false); setModalType(null) }} />
    </div>
  )
}
