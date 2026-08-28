import { useMemo, useState } from 'react';
import { Plus, PiggyBank, AlertTriangle, Pencil, ChevronLeft, ChevronRight } from 'lucide-react';
import { getIcon } from '../lib/icons';
import type { Budget, Category, Transaction } from '../types';
import { formatCurrency, formatMonth, getMonthStart, getMonthEnd } from '../lib/constants';
import { BudgetModal } from '../components/BudgetModal';

interface BudgetsProps {
  budgets: Budget[];
  categories: Category[];
  transactions: Transaction[];
  onSaved: () => void;
}

export function Budgets({ budgets, categories, transactions, onSaved }: BudgetsProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [monthOffset, setMonthOffset] = useState(0);

  const monthDate = useMemo(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + monthOffset);
    d.setDate(1);
    return d;
  }, [monthOffset]);

  const monthStr = monthDate.toISOString().slice(0, 10);
  const monthStart = getMonthStart(monthDate);
  const monthEnd = getMonthEnd(monthDate);

  const monthBudgets = budgets.filter((b) => b.month === monthStr);

  // Calculate spending per category for this month
  const spendingByCategory = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === 'expense' && t.date >= monthStart && t.date <= monthEnd)
      .forEach((t) => {
        const key = t.category_id ?? 'uncategorized';
        map.set(key, (map.get(key) ?? 0) + t.amount);
      });
    return map;
  }, [transactions, monthStart, monthEnd]);

  const totalMonthExpenses = useMemo(
    () => Array.from(spendingByCategory.values()).reduce((s, v) => s + v, 0),
    [spendingByCategory]
  );

  const overallBudget = monthBudgets.find((b) => b.category_id === null);
  const categoryBudgets = monthBudgets.filter((b) => b.category_id !== null);

  const handleAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleEdit = (b: Budget) => {
    setEditing(b);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Month navigator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMonthOffset((m) => m - 1)}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Previous month"
          >
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white min-w-[160px] text-center">
            {formatMonth(monthDate)}
          </h2>
          <button
            onClick={() => setMonthOffset((m) => m + 1)}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Next month"
            disabled={monthOffset >= 0}
          >
            <ChevronRight size={20} />
          </button>
        </div>
        {monthOffset !== 0 && (
          <button
            onClick={() => setMonthOffset(0)}
            className="text-sm text-brand-600 dark:text-brand-400 hover:underline"
          >
            Today
          </button>
        )}
      </div>

      {/* Overall budget card */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400">
              <PiggyBank size={18} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Overall Budget
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">All expenses combined</p>
            </div>
          </div>
          <button
            onClick={() => (overallBudget ? handleEdit(overallBudget) : handleAdd())}
            className="btn-ghost text-sm"
          >
            {overallBudget ? <Pencil size={15} /> : <Plus size={15} />}
            {overallBudget ? 'Edit' : 'Set'}
          </button>
        </div>

        {overallBudget ? (
          <BudgetProgress
            spent={totalMonthExpenses}
            budget={overallBudget.amount}
            label="Total spent"
          />
        ) : (
          <div className="flex items-center justify-center py-6 text-sm text-slate-500 dark:text-slate-400">
            No overall budget set. Click "Set" to create one.
          </div>
        )}
      </div>

      {/* Category budgets */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Category Budgets
          </h3>
          <button onClick={handleAdd} className="btn-primary text-sm">
            <Plus size={16} /> Add budget
          </button>
        </div>

        {categoryBudgets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
              <PiggyBank className="text-slate-400" size={26} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
              No category budgets set for this month.
            </p>
            <button onClick={handleAdd} className="btn-primary text-sm">
              <Plus size={16} /> Add your first budget
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {categoryBudgets.map((b) => {
              const cat = categories.find((c) => c.id === b.category_id);
              const spent = spendingByCategory.get(b.category_id!) ?? 0;
              const IconComp = cat
                ? getIcon(cat.icon)
                : getIcon('Tag');
              return (
                <div key={b.id} className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: cat?.color ?? '#64748b' }}
                  >
                    <IconComp size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {cat?.name ?? 'Unknown'}
                      </span>
                      <button
                        onClick={() => handleEdit(b)}
                        className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                      >
                        <Pencil size={14} />
                      </button>
                    </div>
                    <BudgetProgress spent={spent} budget={b.amount} label="" compact />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BudgetModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        month={monthStr}
        onSaved={onSaved}
        editing={editing}
      />
    </div>
  );
}

function BudgetProgress({
  spent,
  budget,
  label,
  compact,
}: {
  spent: number;
  budget: number;
  label: string;
  compact?: boolean;
}) {
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const over = budget > 0 && spent > budget;
  const near = pct >= 80 && !over;
  const color = over ? '#ef4444' : near ? '#f59e0b' : '#1eb374';
  const remaining = budget - spent;

  return (
    <div>
      {!compact && (
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
          {over && (
            <span className="flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
              <AlertTriangle size={13} /> Over budget
            </span>
          )}
        </div>
      )}
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {formatCurrency(spent)}
          <span className="text-slate-400 font-normal"> / {formatCurrency(budget)}</span>
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">{pct.toFixed(0)}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      {!compact && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
          {remaining >= 0
            ? `${formatCurrency(remaining)} remaining`
            : `${formatCurrency(Math.abs(remaining))} over budget`}
        </p>
      )}
    </div>
  );
}
