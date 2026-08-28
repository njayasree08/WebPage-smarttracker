import { useMemo, useState } from 'react';
import { Search, Plus, Inbox, Pencil } from 'lucide-react';
import { getIcon } from '../lib/icons';
import type { Transaction, Category } from '../types';
import { formatCurrency, formatDate } from '../lib/constants';

interface HistoryProps {
  transactions: Transaction[];
  categories: Category[];
  onAddTransaction: () => void;
  onEditTransaction: (t: Transaction) => void;
}

export function History({ transactions, categories, onAddTransaction, onEditTransaction }: HistoryProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => {
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && t.category_id !== categoryFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          return (
            t.description?.toLowerCase().includes(q) ||
            t.category?.name?.toLowerCase().includes(q) ||
            t.type.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));
  }, [transactions, search, typeFilter, categoryFilter]);

  // Group by date
  const grouped = useMemo(() => {
    const groups = new Map<string, Transaction[]>();
    filtered.forEach((t) => {
      const groups2 = groups.get(t.date) ?? [];
      groups2.push(t);
      groups.set(t.date, groups2);
    });
    return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const totalIncome = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpenses = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-5">
      {/* Search & filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              className="input pl-11"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input w-auto"
            >
              <option value="all">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input w-auto"
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary bar */}
        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
          <span className="text-slate-500 dark:text-slate-400">
            {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
          </span>
          <span className="text-brand-600 dark:text-brand-400 font-medium">
            +{formatCurrency(totalIncome)}
          </span>
          <span className="text-red-600 dark:text-red-400 font-medium">
            -{formatCurrency(totalExpenses)}
          </span>
        </div>
      </div>

      {/* Transactions list */}
      {grouped.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
            <Inbox className="text-slate-400" size={30} />
          </div>
          <p className="text-slate-600 dark:text-slate-300 font-medium mb-1">No transactions found</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            {search || typeFilter !== 'all' || categoryFilter !== 'all'
              ? 'Try adjusting your filters.'
              : 'Add your first transaction to get started.'}
          </p>
          <button onClick={onAddTransaction} className="btn-primary">
            <Plus size={18} /> Add transaction
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([date, items]) => {
            const dayTotal = items.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
            return (
              <div key={date}>
                <div className="flex items-center justify-between px-1 mb-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {formatDate(date)}
                  </h3>
                  <span className={`text-xs font-medium ${dayTotal >= 0 ? 'text-brand-600 dark:text-brand-400' : 'text-red-600 dark:text-red-400'}`}>
                    {dayTotal >= 0 ? '+' : ''}{formatCurrency(dayTotal)}
                  </span>
                </div>
                <div className="card divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                  {items.map((t) => {
                    const cat = categories.find((c) => c.id === t.category_id);
                    const IconComp = cat
                      ? getIcon(cat.icon)
                      : getIcon('Tag');
                    return (
                      <button
                        key={t.id}
                        onClick={() => onEditTransaction(t)}
                        className="w-full flex items-center gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition text-left group"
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
                            {cat?.name ?? 'Uncategorized'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              t.type === 'income'
                                ? 'text-brand-600 dark:text-brand-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {t.type === 'income' ? '+' : '-'}
                            {formatCurrency(t.amount)}
                          </span>
                          <Pencil className="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-400 transition" size={15} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
