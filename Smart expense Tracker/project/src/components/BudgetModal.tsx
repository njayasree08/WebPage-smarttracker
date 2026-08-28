import { useEffect, useState } from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { Modal } from './Modal';
import type { Budget, Category } from '../types';
import { upsertBudget, deleteBudget } from '../lib/api';

interface BudgetModalProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  month: string;
  onSaved: () => void;
  editing?: Budget | null;
}

export function BudgetModal({ open, onClose, categories, month, onSaved, editing }: BudgetModalProps) {
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (open) {
      setCategoryId(editing?.category_id ?? '');
      setAmount(editing ? String(editing.amount) : '');
      setError(null);
    }
  }, [open, editing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt < 0) {
      setError('Please enter a valid amount.');
      return;
    }
    setSaving(true);
    try {
      await upsertBudget({
        category_id: categoryId || null,
        amount: amt,
        month,
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save budget.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editing) return;
    setDeleting(true);
    try {
      await deleteBudget(editing.id);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete budget.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Budget' : 'Set Budget'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Category
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="input"
            disabled={!!editing}
          >
            <option value="">Overall (all expenses)</option>
            {categories
              .filter((c) => c.type === 'expense')
              .map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
          </select>
          {editing && (
            <p className="text-xs text-slate-400 mt-1">Category cannot be changed when editing.</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Monthly Limit
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="input pl-8 text-lg font-semibold"
              autoFocus
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex gap-2 pt-2">
          {editing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="btn-secondary text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              {deleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
            </button>
          )}
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? <Loader2 size={18} className="animate-spin" /> : editing ? 'Save changes' : 'Set budget'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
