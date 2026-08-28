import { supabase } from './supabase';
import type { Category, CategoryInput, Transaction, TransactionInput, Budget, BudgetInput } from '../types';
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from './constants';

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');
  if (error) throw error;
  return data ?? [];
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateCategory(id: string, input: Partial<CategoryInput>): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

export async function ensureDefaultCategories(): Promise<void> {
  const { data: existing } = await supabase.from('categories').select('id').limit(1);
  if (existing && existing.length > 0) return;

  const rows = [
    ...DEFAULT_EXPENSE_CATEGORIES.map((c) => ({ ...c, type: 'expense' as const })),
    ...DEFAULT_INCOME_CATEGORIES.map((c) => ({ ...c, type: 'income' as const })),
  ];
  const { error } = await supabase.from('categories').insert(rows);
  if (error) throw error;
}

export async function fetchTransactions(opts?: {
  startDate?: string;
  endDate?: string;
  type?: string;
  categoryId?: string;
  search?: string;
  limit?: number;
}): Promise<Transaction[]> {
  let query = supabase
    .from('transactions')
    .select('*, category:categories(*)')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (opts?.startDate) query = query.gte('date', opts.startDate);
  if (opts?.endDate) query = query.lte('date', opts.endDate);
  if (opts?.type && opts.type !== 'all') query = query.eq('type', opts.type);
  if (opts?.categoryId) query = query.eq('category_id', opts.categoryId);
  if (opts?.limit) query = query.limit(opts.limit);

  const { data, error } = await query;
  if (error) throw error;

  let rows = data ?? [];
  if (opts?.search) {
    const q = opts.search.toLowerCase();
    rows = rows.filter(
      (t) =>
        t.description?.toLowerCase().includes(q) ||
        t.category?.name?.toLowerCase().includes(q)
    );
  }
  return rows;
}

export async function createTransaction(input: TransactionInput): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .insert(input)
    .select('*, category:categories(*)')
    .single();
  if (error) throw error;
  return data;
}

export async function updateTransaction(id: string, input: Partial<TransactionInput>): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .update(input)
    .eq('id', id)
    .select('*, category:categories(*)')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchBudgets(month: string): Promise<Budget[]> {
  const { data, error } = await supabase
    .from('budgets')
    .select('*, category:categories(*)')
    .eq('month', month)
    .order('created_at');
  if (error) throw error;
  return data ?? [];
}

export async function upsertBudget(input: BudgetInput): Promise<Budget> {
  const { data: existing } = await supabase
    .from('budgets')
    .select('id')
    .eq('month', input.month)
    .eq('category_id', input.category_id)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from('budgets')
      .update({ amount: input.amount })
      .eq('id', existing.id)
      .select('*, category:categories(*)')
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase
    .from('budgets')
    .insert(input)
    .select('*, category:categories(*)')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBudget(id: string): Promise<void> {
  const { error } = await supabase.from('budgets').delete().eq('id', id);
  if (error) throw error;
}
