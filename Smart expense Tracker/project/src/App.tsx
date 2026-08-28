import { useEffect, useState, useCallback } from 'react';
import { LayoutDashboard, Receipt, PiggyBank, Tags, Plus, LogOut, Loader2, type LucideIcon } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { AuthPage } from './pages/AuthPage';
import { Dashboard } from './pages/Dashboard';
import { History } from './pages/History';
import { Budgets } from './pages/Budgets';
import { Categories } from './pages/Categories';
import { TransactionModal } from './components/TransactionModal';
import type { Category, Transaction, Budget, TransactionType } from './types';
import {
  fetchCategories,
  fetchTransactions,
  fetchBudgets,
  ensureDefaultCategories,
} from './lib/api';
import { getMonthStart, getMonthEnd, formatCurrency } from './lib/constants';
import { showNotification, getNotificationPermission } from './lib/notifications';

type Page = 'dashboard' | 'history' | 'budgets' | 'categories';

const NAV_ITEMS: { id: Page; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'history', label: 'History', icon: Receipt },
  { id: 'budgets', label: 'Budgets', icon: PiggyBank },
  { id: 'categories', label: 'Categories', icon: Tags },
];

export function App() {
  const { user, loading, signOut } = useAuth();
  const [page, setPage] = useState<Page>('dashboard');
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [defaultTxType, setDefaultTxType] = useState<TransactionType>('expense');
  const [notifiedBudgets, setNotifiedBudgets] = useState<Set<string>>(new Set());

  const loadData = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      const [cats, txs, buds] = await Promise.all([
        fetchCategories(),
        fetchTransactions(),
        fetchBudgets(getMonthStart()),
      ]);
      setCategories(cats);
      setTransactions(txs);
      setBudgets(buds);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  // Initialize default categories on first login
  useEffect(() => {
    if (!user) return;
    ensureDefaultCategories()
      .then(() => loadData())
      .catch((err) => {
        console.error('Failed to ensure categories:', err);
        loadData();
      });
  }, [user, loadData]);

  // Budget alert notifications
  useEffect(() => {
    if (transactions.length === 0 || budgets.length === 0) return;
    if (getNotificationPermission() !== 'granted') return;

    const monthStart = getMonthStart();
    const monthEnd = getMonthEnd();
    const monthExpenses = transactions
      .filter((t) => t.type === 'expense' && t.date >= monthStart && t.date <= monthEnd)
      .reduce((s, t) => s + t.amount, 0);

    const newNotified = new Set(notifiedBudgets);

    budgets.forEach((b) => {
      const key = b.id;
      if (newNotified.has(key)) return;
      const spent = b.category_id
        ? transactions
            .filter((t) => t.type === 'expense' && t.category_id === b.category_id && t.date >= monthStart && t.date <= monthEnd)
            .reduce((s, t) => s + t.amount, 0)
        : monthExpenses;

      if (b.amount > 0 && spent >= b.amount) {
        const catName = b.category ? b.category.name : 'overall';
        showNotification(
          'Budget Alert',
          `You've reached your ${catName} budget limit of ${formatCurrency(b.amount)} for this month.`
        );
        newNotified.add(key);
      } else if (b.amount > 0 && spent >= b.amount * 0.8) {
        const catName = b.category ? b.category.name : 'overall';
        showNotification(
          'Budget Warning',
          `You've used ${formatCurrency(spent)} of your ${formatCurrency(b.amount)} ${catName} budget (80%).`
        );
        newNotified.add(key);
      }
    });

    if (newNotified.size !== notifiedBudgets.size) {
      setNotifiedBudgets(newNotified);
    }
  }, [transactions, budgets, notifiedBudgets]);

  const handleAddTransaction = () => {
    setEditingTx(null);
    setDefaultTxType('expense');
    setTxModalOpen(true);
  };

  const handleEditTransaction = (t: Transaction) => {
    setEditingTx(t);
    setTxModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Header
        rightSlot={
          <button
            onClick={signOut}
            className="btn-ghost text-sm hidden sm:inline-flex"
            aria-label="Sign out"
          >
            <LogOut size={18} /> Sign out
          </button>
        }
      />

      {/* Desktop nav */}
      <nav className="hidden sm:block sticky top-16 z-30 backdrop-blur-xl bg-white/80 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-6 flex items-center gap-1 h-12">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  page === item.id
                    ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 sm:pb-8">
        {dataLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="animate-spin text-brand-600" size={28} />
          </div>
        ) : (
          <>
            {page === 'dashboard' && (
              <Dashboard
                transactions={transactions}
                categories={categories}
                budgets={budgets}
                onAddTransaction={handleAddTransaction}
                onEditTransaction={handleEditTransaction}
              />
            )}
            {page === 'history' && (
              <History
                transactions={transactions}
                categories={categories}
                onAddTransaction={handleAddTransaction}
                onEditTransaction={handleEditTransaction}
              />
            )}
            {page === 'budgets' && (
              <Budgets
                budgets={budgets}
                categories={categories}
                transactions={transactions}
                onSaved={loadData}
              />
            )}
            {page === 'categories' && (
              <Categories categories={categories} onSaved={loadData} />
            )}
          </>
        )}
      </main>

      {/* Mobile bottom nav */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-xl bg-white/90 dark:bg-slate-950/90 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-around h-16 px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition ${
                  page === item.id
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Floating add button (mobile) */}
      <button
        onClick={handleAddTransaction}
        className="sm:hidden fixed bottom-20 right-4 z-40 w-14 h-14 rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 flex items-center justify-center hover:bg-brand-700 active:scale-95 transition"
        aria-label="Add transaction"
      >
        <Plus size={26} />
      </button>

      <TransactionModal
        open={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        categories={categories}
        onSaved={loadData}
        editing={editingTx}
        defaultType={defaultTxType}
      />
    </div>
  );
}
