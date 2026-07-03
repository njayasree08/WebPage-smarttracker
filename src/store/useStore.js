import { create } from 'zustand'

const API = '/api'
const LS  = key => `expension_${key}`

const getStoredSession = () => {
  if (typeof window === 'undefined') return { token: null, user: null }
  try {
    const token = window.localStorage.getItem(LS('token'))
    const user  = window.localStorage.getItem(LS('user'))
    return { token, user: user ? JSON.parse(user) : null }
  } catch {
    return { token: null, user: null }
  }
}

const storedSession = getStoredSession()

export const useStore = create((set, get) => ({
  // ── Auth ──────────────────────────────────────────────────────────────────
  isLoggedIn:   Boolean(storedSession.token),
  user:         storedSession.user,
  token:        storedSession.token,
  authError:    '',
  authLoading:  false,

  // ── UI ────────────────────────────────────────────────────────────────────
  currentTab: 'dashboard',
  theme: localStorage.getItem(LS('theme')) || 'dark',
  language: localStorage.getItem(LS('language')) || 'English',
  currency: localStorage.getItem(LS('currency')) || 'INR',

  // ── Data ──────────────────────────────────────────────────────────────────
  transactions:        [],
  transactionsLoading: false,
  transactionsError:   '',
  budget:              Number(localStorage.getItem(LS('budget'))) || 100000,
  notifications:       [],
  notificationsEnabled: localStorage.getItem(LS('notificationsEnabled')) !== 'false',

  allowAddIncome:  localStorage.getItem(LS('allowAddIncome'))  !== 'false',
  allowAddExpense: localStorage.getItem(LS('allowAddExpense')) !== 'false',
  allowAddTrip:    localStorage.getItem(LS('allowAddTrip'))    !== 'false',

  trips:         [],
  tripsLoading:  false,

  // ── Auth Actions ──────────────────────────────────────────────────────────
  login(user, token) {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LS('token'), token)
      window.localStorage.setItem(LS('user'),  JSON.stringify(user))
    }
    set({ isLoggedIn: true, user, token, authError: '' })
  },

  logout() {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(LS('token'))
      window.localStorage.removeItem(LS('user'))
    }
    set({ isLoggedIn: false, user: null, token: null, authError: '', transactions: [], trips: [], currentTab: 'dashboard' })
  },

  setAuthError(error)      { set({ authError: error }) },
  setAuthLoading(isLoading){ set({ authLoading: isLoading }) },

  // ── UI Actions ────────────────────────────────────────────────────────────
  setTab(tab) { set({ currentTab: tab }) },

  toggleTheme() {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(LS('theme'), next)
    if (next === 'light') {
      document.documentElement.classList.add('light')
    } else {
      document.documentElement.classList.remove('light')
    }
    set({ theme: next })
  },

  setLanguage(lang) {
    try { localStorage.setItem(LS('language'), lang) } catch {}
    set({ language: lang })
  },

  setCurrency(curr) {
    try { localStorage.setItem(LS('currency'), curr) } catch {}
    set({ currency: curr })
  },

  setAllowAddIncome(value) {
    try { localStorage.setItem(LS('allowAddIncome'), String(value)) } catch {}
    set({ allowAddIncome: value })
  },

  setAllowAddExpense(value) {
    try { localStorage.setItem(LS('allowAddExpense'), String(value)) } catch {}
    set({ allowAddExpense: value })
  },

  setAllowAddTrip(value) {
    try { localStorage.setItem(LS('allowAddTrip'), String(value)) } catch {}
    set({ allowAddTrip: value })
  },

  setBudget(amount) {
    localStorage.setItem(LS('budget'), String(amount))
    set({ budget: amount })
  },

  setNotificationsEnabled(value) {
    try { localStorage.setItem(LS('notificationsEnabled'), String(value)) } catch {}
    set({ notificationsEnabled: value })
  },

  clearAppData() {
    if (typeof window !== 'undefined') {
      [
        'token', 'user', 'theme', 'language', 'currency', 'budget',
        'notificationsEnabled', 'allowAddIncome', 'allowAddExpense', 'allowAddTrip'
      ].forEach(key => window.localStorage.removeItem(LS(key)))
      document.documentElement.classList.remove('light')
    }
    set({
      isLoggedIn: false,
      user: null,
      token: null,
      authError: '',
      authLoading: false,
      transactions: [],
      transactionsLoading: false,
      transactionsError: '',
      trips: [],
      tripsLoading: false,
      notifications: [],
      notificationsEnabled: true,
      allowAddIncome: true,
      allowAddExpense: true,
      allowAddTrip: true,
      language: 'English',
      currency: 'INR',
      budget: 100000,
      theme: 'dark',
    })
  },

  clearNotifications() { set({ notifications: [] }) },

  // ── Transaction API Actions ───────────────────────────────────────────────
  async fetchTransactions() {
    const { token } = get()
    if (!token) return
    set({ transactionsLoading: true, transactionsError: '' })
    try {
      const res = await fetch(`${API}/transactions`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to load transactions')
      const data = await res.json()
      set({ transactions: data })
    } catch (err) {
      set({ transactionsError: err.message })
    } finally {
      set({ transactionsLoading: false })
    }
  },

  async loadSampleData() {
    await Promise.all([get().fetchTransactions(), get().fetchTrips()])
  },

  async addTransaction(tx) {
    const { token, budget, notificationsEnabled } = get()
    const res = await fetch(`${API}/transactions`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify(tx),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.message || 'Failed to add transaction')
    }
    const created = await res.json()
    set((state) => {
      const transactions  = [created, ...state.transactions]
      const notifications = [...state.notifications]
      if (tx.type === 'expense' && notificationsEnabled) {
        const currentMonth   = new Date().toISOString().slice(0, 7)
        const monthlyIncome  = transactions.filter(t => t.type === 'income'  && t.date.startsWith(currentMonth)).reduce((s,t)=>s+Number(t.amount),0)
        const monthlyExpense = transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth)).reduce((s,t)=>s+Number(t.amount),0)
        const incomeBase = monthlyIncome || budget
        if (incomeBase > 0 && monthlyExpense / incomeBase > 0.7) {
          notifications.push({
            id: Date.now(),
            title: '⚠️ Spending Alert',
            body: `Monthly expenses exceeded 70% of income (${monthlyExpense.toLocaleString('en-IN')} / ${incomeBase.toLocaleString('en-IN')})`,
          })
        }
      }
      return { transactions, notifications }
    })
    return created
  },

  async updateTransaction(id, updates) {
    const { token } = get()
    const res = await fetch(`${API}/transactions/${id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify(updates),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.message || 'Failed to update transaction')
    }
    const updated = await res.json()
    set(state => ({ transactions: state.transactions.map(t => t.id === id ? updated : t) }))
    return updated
  },

  async deleteTransaction(id) {
    const { token } = get()
    const res = await fetch(`${API}/transactions/${id}`, {
      method:  'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.message || 'Failed to delete transaction')
    }
    set(state => ({ transactions: state.transactions.filter(t => t.id !== id) }))
  },

  // ── Trips API Actions ─────────────────────────────────────────────────────
  async fetchTrips() {
    const { token } = get()
    if (!token) return
    set({ tripsLoading: true })
    try {
      const res = await fetch(`${API}/trips`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to load trips')
      const data = await res.json()
      set({ trips: data })
    } catch (_) {
      // silently fail — trips will be empty
    } finally {
      set({ tripsLoading: false })
    }
  },

  async addTrip(trip) {
    const { token, notificationsEnabled } = get()
    const res = await fetch(`${API}/trips`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify(trip),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.message || 'Failed to add trip')
    }
    const created = await res.json()
    set(state => {
      const trips = [...state.trips, created]
      const notifications = [...state.notifications]
      if (notificationsEnabled && created.budget > 0 && created.spent > created.budget) {
        notifications.push({
          id: Date.now(),
          title: '🚨 Trip Budget Exceeded',
          body: `${created.title} has exceeded its budget by ${Math.max(0, created.spent - created.budget).toLocaleString('en-IN')}`,
        })
      }
      return { trips, notifications }
    })
    return created
  },

  async updateTrip(id, updates) {
    const { token } = get()
    const res = await fetch(`${API}/trips/${id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body:    JSON.stringify(updates),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.message || 'Failed to update trip')
    }
    const updated = await res.json()
    set(state => ({ trips: state.trips.map(t => t.id === id ? updated : t) }))
    return updated
  },

  async deleteTrip(id) {
    const { token } = get()
    const res = await fetch(`${API}/trips/${id}`, {
      method:  'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.message || 'Failed to delete trip')
    }
    set(state => ({ trips: state.trips.filter(t => t.id !== id) }))
  },
}))
