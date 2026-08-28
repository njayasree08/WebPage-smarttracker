import { useEffect, useState } from 'react';
import { Trash2, Loader2, Plus } from 'lucide-react';
import { Modal } from './Modal';
import { getIcon } from '../lib/icons';
import type { Category, CategoryInput, TransactionType } from '../types';
import { createCategory, updateCategory, deleteCategory } from '../lib/api';
import { CATEGORY_ICONS, CATEGORY_COLORS } from '../lib/constants';

interface CategoryModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing?: Category | null;
  defaultType?: TransactionType;
}

export function CategoryModal({ open, onClose, onSaved, editing, defaultType = 'expense' }: CategoryModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('Tag');
  const [color, setColor] = useState(CATEGORY_COLORS[0]);
  const [type, setType] = useState<TransactionType>(defaultType);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(editing?.name ?? '');
      setIcon(editing?.icon ?? 'Tag');
      setColor(editing?.color ?? CATEGORY_COLORS[0]);
      setType(editing?.type ?? defaultType);
      setError(null);
    }
  }, [open, editing, defaultType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Please enter a category name.');
      return;
    }
    setSaving(true);
    const input: CategoryInput = { name: name.trim(), icon, color, type };
    try {
      if (editing) {
        await updateCategory(editing.id, input);
      } else {
        await createCategory(input);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editing) return;
    setDeleting(true);
    try {
      await deleteCategory(editing.id);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete category.');
    } finally {
      setDeleting(false);
    }
  };

  const IconComp = getIcon(icon);

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Category' : 'New Category'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Coffee"
            className="input"
            autoFocus
            maxLength={50}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Type
          </label>
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-2.5 rounded-lg text-sm font-semibold transition ${
                type === 'expense'
                  ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-2.5 rounded-lg text-sm font-semibold transition ${
                type === 'income'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Income
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Icon
          </label>
          <div className="grid grid-cols-8 gap-1.5 max-h-32 overflow-y-auto p-2 rounded-xl border border-slate-200 dark:border-slate-800">
            {CATEGORY_ICONS.map((iconName) => {
              const Comp = getIcon(iconName);
              return (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setIcon(iconName)}
                  className={`p-2 rounded-lg flex items-center justify-center transition ${
                    icon === iconName
                      ? 'bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Comp size={18} />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Color
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full transition ring-offset-2 dark:ring-offset-slate-900 ${
                  color === c ? 'ring-2 ring-slate-400 dark:ring-slate-500 scale-110' : ''
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
            style={{ backgroundColor: color }}
          >
            <IconComp size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {name || 'Category name'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{type}</p>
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
            {saving ? <Loader2 size={18} className="animate-spin" /> : editing ? 'Save changes' : (
              <>
                <Plus size={18} /> Create category
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
