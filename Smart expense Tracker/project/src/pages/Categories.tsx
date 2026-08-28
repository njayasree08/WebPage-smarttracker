import { useState } from 'react';
import { Plus, Pencil, Tag } from 'lucide-react';
import { getIcon } from '../lib/icons';
import type { Category, TransactionType } from '../types';
import { CategoryModal } from '../components/CategoryModal';

interface CategoriesProps {
  categories: Category[];
  onSaved: () => void;
}

export function Categories({ categories, onSaved }: CategoriesProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [filterType, setFilterType] = useState<'all' | TransactionType>('all');

  const filtered = categories.filter((c) => filterType === 'all' || c.type === filterType);
  const expenseCats = filtered.filter((c) => c.type === 'expense');
  const incomeCats = filtered.filter((c) => c.type === 'income');

  const handleAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleEdit = (c: Category) => {
    setEditing(c);
    setModalOpen(true);
  };

  const renderCategory = (cat: Category) => {
    const IconComp = getIcon(cat.icon);
    return (
      <button
        key={cat.id}
        onClick={() => handleEdit(cat)}
        className="card p-4 flex items-center gap-3 hover:shadow-md transition group text-left"
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
          style={{ backgroundColor: cat.color }}
        >
          <IconComp size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {cat.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{cat.type}</p>
        </div>
        <Pencil className="text-slate-300 dark:text-slate-600 group-hover:text-slate-500 dark:group-hover:text-slate-400 transition" size={16} />
      </button>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Categories</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Organize your income and expenses
          </p>
        </div>
        <button onClick={handleAdd} className="btn-primary">
          <Plus size={18} /> New category
        </button>
      </div>

      {/* Filter tabs */}
      <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        {(['all', 'expense', 'income'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${
              filterType === t
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {t === 'all' ? 'All' : t + 's'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
            <Tag className="text-slate-400" size={30} />
          </div>
          <p className="text-slate-600 dark:text-slate-300 font-medium mb-1">No categories yet</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            Create categories to organize your transactions.
          </p>
          <button onClick={handleAdd} className="btn-primary">
            <Plus size={18} /> Create category
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {(filterType === 'all' || filterType === 'expense') && expenseCats.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3 px-1">
                Expense Categories
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {expenseCats.map(renderCategory)}
              </div>
            </div>
          )}
          {(filterType === 'all' || filterType === 'income') && incomeCats.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3 px-1">
                Income Categories
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {incomeCats.map(renderCategory)}
              </div>
            </div>
          )}
        </div>
      )}

      <CategoryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={onSaved}
        editing={editing}
      />
    </div>
  );
}
