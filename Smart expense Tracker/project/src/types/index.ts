export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  type: TransactionType;
  category_id: string | null;
  description: string | null;
  date: string;
  created_at: string;
  category?: Category | null;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string | null;
  amount: number;
  month: string;
  created_at: string;
  category?: Category | null;
}

export interface CategoryInput {
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}

export interface TransactionInput {
  amount: number;
  type: TransactionType;
  category_id: string | null;
  description: string | null;
  date: string;
}

export interface BudgetInput {
  category_id: string | null;
  amount: number;
  month: string;
}
