import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, ArrowUpRight, ArrowDownRight, Plus } from 'lucide-react';
import { getIcon } from '../lib/icons';
import type { Transaction, Category, Budget } from '../types';
import { formatCurrency, formatDate, formatMonth, getMonthStart, getMonthEnd } from '../lib/constants';

interface DashboardProps {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  onAddTransaction: () => void;
  onEditTransaction: (t: Transaction) => void;
}

export function Dashboard({ transactions, categories, budgets, onAddTransaction, onEditTransaction }: DashboardProps) {
  const now = new Date();
  const monthStart = getMonthStart(now);
  const monthEnd = getMonthEnd(now);

  const stats = useMemo(() => {
    const monthTx = transactions.filter((t) => t.date >= monthStart && t.date <= monthEnd);
    const income = monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const balance = income - expenses;

    const allIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const allExpenses = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const totalBalance = allIncome - allExpenses;

    // Category breakdown for expenses this month
    const byCategory = new Map<string, number>();
    monthTx
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const key = t.category_id ?? 'uncategorized';
        byCategory.set(key, (byCategory.get(key) ?? 0) + t.amount);
      });

    const categoryBreakdown = Array.from(byCategory.entries())
      .map(([catId, amount]) => {
        const cat = categories.find((c) => c.id === catId);
        return {
          id: catId,
          name: cat?.name ?? 'Uncategorized',
          color: cat?.color ?? '#64748b',
          icon: cat?.icon ?? 'Tag',
          amount,
          percentage: expenses > 0 ? (amount / expenses) * 100 : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    return { income, expenses, balance, totalBalance, categoryBreakdown, monthTx };
  }, [transactions, categories, monthStart, monthEnd]);

  const recentTransactions = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at)).slice(0, 6),
    [transactions]
  );

  const overallBudget = budgets.find((b) => b.category_id === null);
  const budgetOver = overallBudget && stats.expenses > overallBudget.amount;

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Balance"
          value={formatCurrency(stats.totalBalance)}
          icon={<Wallet size={20} />}
          accent="brand"
        />
        <StatCard
          label="This Month Income"
          value={formatCurrency(stats.income)}
          icon={<ArrowUpRight size={20} />}
          accent="green"
        />
        <StatCard
          label="This Month Expenses"
          value={formatCurrency(stats.expenses)}
          icon={<ArrowDownRight size={20} />}
          accent="red"
        />
        <StatCard
          label="Monthly Balance"
          value={formatCurrency(stats.balance)}
          icon={<PiggyBank size={20} />}
          accent={stats.balance >= 0 ? 'brand' : 'red'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spending by category */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Spending by Category
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{formatMonth(now)}</p>
            </div>
          </div>

          {stats.categoryBreakdown.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                <TrendingDown className="text-slate-400" size={26} />
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No expenses this month yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.categoryBreakdown.map((cat) => {
                const IconComp = getIcon(cat.icon);
                return (
                  <div key={cat.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
                          style={{ backgroundColor: cat.color }}
                        >
                          <IconComp size={15} />
                        </div>
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {cat.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {formatCurrency(cat.amount)}
                        </span>
                        <span className="text-xs text-slate-400 ml-2">
                          {cat.percentage.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Budget progress */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
            Budget Overview
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">{formatMonth(now)}</p>

          {overallBudget ? (
            <div>
              <BudgetRing
                spent={stats.expenses}
                budget={overallBudget.amount}
                over={budgetOver ?? false}
              />
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Spent</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatCurrency(stats.expenses)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Budget</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatCurrency(overallBudget.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Remaining</span>
                  <span className={`font-semibold ${budgetOver ? 'text-red-600 dark:text-red-400' : 'text-brand-600 dark:text-brand-400'}`}>
                    {formatCurrency(overallBudget.amount - stats.expenses)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                <PiggyBank className="text-slate-400" size={26} />
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                No overall budget set for this month.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Recent Transactions
          </h3>
          <button onClick={onAddTransaction} className="btn-ghost text-sm">
            <Plus size={16} /> Add
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
              <TrendingUp className="text-slate-400" size={26} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
              No transactions yet. Add your first one!
            </p>
            <button onClick={onAddTransaction} className="btn-primary text-sm">
              <Plus size={16} /> Add transaction
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentTransactions.map((t) => {
              const cat = categories.find((c) => c.id === t.category_id);
              const IconComp = cat
                ? getIcon(cat.icon)
                : getIcon('Tag');
              return (
                <button
                  key={t.id}
                  onClick={() => onEditTransaction(t)}
                  className="w-full flex items-center gap-3 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-lg transition text-left"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: cat?.color ?? '#64748b' }}
                  >
                    <IconComp size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {t.description || cat?.name || 'Transaction'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {cat?.name ?? 'Uncategorized'} · {formatDate(t.date)}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-semibold shrink-0 ${
                      t.type === 'income'
                        ? 'text-brand-600 dark:text-brand-400'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {formatCurrency(t.amount)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: 'brand' | 'green' | 'red';
}) {
  const colors = {
    brand: 'bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  };
  return (
    <div className="card p-5 animate-slide-up">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colors[accent]}`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{value}</p>
    </div>
  );
}

function BudgetRing({ spent, budget, over }: { spent: number; budget: number; over: boolean }) {
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const color = over ? '#ef4444' : pct > 80 ? '#f59e0b' : '#1eb374';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="10"
            className="stroke-slate-100 dark:stroke-slate-800"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            stroke={color}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">{pct.toFixed(0)}%</span>
          <span className="text-xs text-slate-500 dark:text-slate-400">used</span>
        </div>
      </div>
    </div>
  );
}
