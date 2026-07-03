import React, { useMemo, useState } from 'react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area
} from 'recharts'
import { TrendingUp, TrendingDown, Wallet, BarChart2, PieChart as PieIcon, Activity } from 'lucide-react'
import { useStore }  from '../store/useStore'
import { formatCurrency, getLocale } from '../utils/format'

const PIE_COLORS = ['#06b6d4','#8b5cf6','#f59e0b','#ef4444','#10b981','#3b82f6','#ec4899','#f97316','#a78bfa','#34d399']
const MONTH_ABBR = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function DarkTip({ active, payload, label, currency, locale }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#13182a', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'10px 14px', fontSize:12 }}>
      {label && <p style={{ fontWeight:600, color:'#94a3b8', marginBottom:6 }}>{label}</p>}
      {payload.map(p => (
        <p key={p.name} style={{ display:'flex', alignItems:'center', gap:6, marginBottom:3 }}>
          <span style={{ width:8, height:8, borderRadius:'50%', background:p.color??p.stroke??p.fill, flexShrink:0 }}/>
          <span style={{ color:'#64748b' }}>{p.name}:</span>
          <span style={{ fontWeight:600, color:'#e2e8f0' }}>{formatCurrency(p.value, currency, locale)}</span>
        </p>
      ))}
    </div>
  )
}

function PieTip({ active, payload, currency, locale }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div style={{ background:'#13182a', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, padding:'10px 14px', fontSize:12 }}>
      <p style={{ fontWeight:600, color:d.payload.fill, marginBottom:3 }}>{d.name}</p>
      <p style={{ color:'#e2e8f0' }}>{formatCurrency(d.value, currency, locale)}</p>
      <p style={{ color:'#64748b', marginTop:2 }}>{d.payload.percent}% of total</p>
    </div>
  )
}

function KpiCard({ label, value, sub, icon:Icon, color, bg }) {
  return (
    <div className="card p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', color:'#4a4228' }}>{label}</span>
        <span style={{ width:36, height:36, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', background:bg }}>
          <Icon size={16} style={{ color }}/>
        </span>
      </div>
      <p style={{ fontSize:22, fontWeight:800, color:'#f0d98a' }}>{value}</p>
      {sub && <p style={{ fontSize:11, color:'#4a4228' }}>{sub}</p>}
    </div>
  )
}

const PERIODS = [
  { label:'3M', months:3  },
  { label:'6M', months:6  },
  { label:'1Y', months:12 },
]

export default function Analysis() {
  const transactions = useStore(s => s.transactions)
  const language = useStore(s => s.language)
  const currency = useStore(s => s.currency)
  const [period, setPeriod] = useState(6)

  const locale = getLocale(language)
  const now = new Date()

  const computed = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense')
    const incomes  = transactions.filter(t => t.type === 'income')

    const totalExp = expenses.reduce((s,t) => s + (+t.amount), 0)
    const totalInc = incomes .reduce((s,t) => s + (+t.amount), 0)
    const balance  = totalInc - totalExp
    const avgMonthly = (() => {
      if (!expenses.length) return 0
      const months = new Set(expenses.map(t => t.date?.slice(0,7))).size || 1
      return totalExp / months
    })()

    const catMap = {}
    expenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + (+t.amount) })
    const catTotal = Object.values(catMap).reduce((s,v)=>s+v,0)
    const categoryData = Object.entries(catMap).sort((a,b)=>b[1]-a[1])
      .map(([name,value],i) => ({
        name, value,
        fill:    PIE_COLORS[i % PIE_COLORS.length],
        percent: catTotal > 0 ? Math.round(value/catTotal*100) : 0,
        pct:     catTotal > 0 ? value/catTotal*100 : 0,
      }))

    const monthly = Array.from({ length: period }).map((_,i) => {
      const d = new Date(now); d.setDate(1); d.setMonth(d.getMonth()-(period-1-i))
      const key = d.toISOString().slice(0,7)
      const inc = transactions.filter(t=>t.type==='income'  &&t.date?.startsWith(key)).reduce((s,t)=>s+(+t.amount),0)
      const exp = transactions.filter(t=>t.type==='expense' &&t.date?.startsWith(key)).reduce((s,t)=>s+(+t.amount),0)
      return { month: MONTH_ABBR[d.getMonth()], Income:inc, Expense:exp, Net:inc-exp }
    })

    const dailyMap = {}
    const cutoff = new Date(now); cutoff.setDate(cutoff.getDate()-29)
    expenses.filter(t => new Date(t.date) >= cutoff).forEach(t => {
      dailyMap[t.date] = (dailyMap[t.date] || 0) + (+t.amount)
    })
    const daily = Array.from({ length:30 }).map((_,i) => {
      const d = new Date(now); d.setDate(d.getDate()-(29-i))
      const key = d.toISOString().slice(0,10)
      return { day:`${d.getDate()} ${MONTH_ABBR[d.getMonth()]}`, amount: dailyMap[key] || 0 }
    })

    return { totalExp, totalInc, balance, avgMonthly, categoryData, monthly, daily }
  }, [transactions, period])

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Analysis</h1>
          <p className="text-sm text-slate-500 mt-0.5">Visual breakdown of your financial activity</p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl"
          style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)' }}>
          {PERIODS.map(({ label, months }) => (
            <button key={label} onClick={() => setPeriod(months)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: period===months ? 'linear-gradient(135deg,#dcc87a,#f0d98a)' : 'transparent',
                color:      period===months ? '#0b0d14' : '#64748b',
              }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <KpiCard label="Total Income"    value={formatCurrency(computed.totalInc, currency, locale)} icon={TrendingUp}  color="#22c55e" bg="rgba(34,197,94,0.12)"   sub="All time"/>
        <KpiCard label="Total Expenses"  value={formatCurrency(computed.totalExp, currency, locale)} icon={TrendingDown} color="#ef4444" bg="rgba(239,68,68,0.12)"   sub="All time"/>
        <KpiCard label="Net Balance"     value={formatCurrency(computed.balance, currency, locale)}  icon={Wallet}
          color={computed.balance>=0?'#3b82f6':'#f97316'}
          bg={computed.balance>=0?'rgba(59,130,246,0.12)':'rgba(249,115,22,0.12)'}
          sub="Income − Expenses"/>
        <KpiCard label="Avg. Monthly Spend" value={formatCurrency(computed.avgMonthly, currency, locale)} icon={Activity} color="#8b5cf6" bg="rgba(139,92,246,0.12)" sub="Per month average"/>
      </div>

      {/* Bar + Pie */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">
            Income vs Expense ({PERIODS.find(p=>p.months===period)?.label})
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={computed.monthly} barCategoryGap="28%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false}/>
              <XAxis dataKey="month" tick={{ fontSize:11, fill:'#475569' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:10, fill:'#475569' }} axisLine={false} tickLine={false}
                tickFormatter={v=>v>=1000?`₹${(v/1000).toFixed(0)}k`:`₹${v}`} width={48}/>
              <Tooltip content={<DarkTip/>} cursor={{ fill:'rgba(255,255,255,0.03)' }} />
              <Legend wrapperStyle={{ fontSize:'11px', color:'#64748b', paddingTop:'8px' }}/>
              <Bar dataKey="Income"  fill="#22c55e" radius={[4,4,0,0]} maxBarSize={28}/>
              <Bar dataKey="Expense" fill="#ef4444" radius={[4,4,0,0]} maxBarSize={28}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Expense Categories</h3>
          {computed.categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={computed.categoryData} dataKey="value" nameKey="name"
                  cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {computed.categoryData.map((e,i) => <Cell key={i} fill={e.fill}/>)}
                </Pie>
                <Tooltip content={<PieTip currency={currency} locale={locale}/>}/>
                <Legend wrapperStyle={{ fontSize:'11px', color:'#64748b', paddingTop:'8px' }}/>
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex flex-col items-center justify-center gap-2" style={{ color:'#4a4228' }}>
              <PieIcon size={36} strokeWidth={1}/>
              <p className="text-sm">No expense data yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Daily area chart */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-1">Daily Spending — Last 30 Days</h3>
        <p className="text-xs text-slate-500 mb-4">Total expenses per day</p>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={computed.daily}>
            <defs>
              <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false}/>
            <XAxis dataKey="day" tick={{ fontSize:9, fill:'#475569' }} axisLine={false} tickLine={false} interval={4}/>
            <YAxis tick={{ fontSize:10, fill:'#475569' }} axisLine={false} tickLine={false}
              tickFormatter={v => v >= 1000 ? `${v/1000}k` : v} width={44}/>
            <Tooltip content={<DarkTip/>} cursor={{ stroke:'rgba(239,68,68,0.25)' }}/>
            <Area type="monotone" dataKey="amount" name="Spent"
              stroke="#ef4444" strokeWidth={2} fill="url(#spendGrad)" dot={false}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Category breakdown table */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-4">Category Breakdown</h3>
        {computed.categoryData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2" style={{ color:'#4a4228' }}>
            <BarChart2 size={32} strokeWidth={1}/>
            <p className="text-sm">No expense data to show</p>
          </div>
        ) : (
          <div className="space-y-3">
            {computed.categoryData.map((cat,i) => (
              <div key={cat.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2.5">
                    <span style={{ width:10, height:10, borderRadius:'50%', background:cat.fill, flexShrink:0 }}/>
                    <span style={{ fontSize:13, color:'#dcc87a', fontWeight:500 }}>{cat.name}</span>
                    {i === 0 && (
                      <span style={{ display:'inline-flex', alignItems:'center', padding:'2px 8px', borderRadius:99, fontSize:10, fontWeight:700, background:'rgba(139,92,246,0.15)', color:'#a78bfa' }}>
                        Top
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span style={{ fontSize:11, color:'#4a4228' }}>{cat.percent}%</span>
                    <span style={{ fontSize:13, fontWeight:600, color:'#dcc87a', minWidth:96, textAlign:'right' }}>{formatCurrency(cat.value, currency, locale)}</span>
                  </div>
                </div>
                <div style={{ height:5, borderRadius:99, overflow:'hidden', background:'rgba(255,255,255,0.06)' }}>
                  <div style={{ height:'100%', borderRadius:99, width:`${cat.pct}%`, background:cat.fill, transition:'width 400ms' }}/>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Net savings line chart */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-4">Net Savings Trend</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={computed.monthly}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false}/>
            <XAxis dataKey="month" tick={{ fontSize:11, fill:'#475569' }} axisLine={false} tickLine={false}/>
            <YAxis tick={{ fontSize:10, fill:'#475569' }} axisLine={false} tickLine={false}
              tickFormatter={v=>v>=1000?`₹${(v/1000).toFixed(0)}k`:v<=-1000?`-₹${(Math.abs(v)/1000).toFixed(0)}k`:`₹${v}`} width={52}/>
            <Tooltip content={<DarkTip/>}/>
            <Line type="monotone" dataKey="Net" name="Net Savings"
              stroke="#3b82f6" strokeWidth={2.5} dot={{ r:4, fill:'#3b82f6', strokeWidth:0 }} activeDot={{ r:6 }}/>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
