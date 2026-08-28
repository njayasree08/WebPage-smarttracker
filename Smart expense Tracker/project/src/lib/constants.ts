import type { CategoryInput } from '../types';

export const DEFAULT_EXPENSE_CATEGORIES: Omit<CategoryInput, 'type'>[] = [
  { name: 'Food & Dining', icon: 'UtensilsCrossed', color: '#f97316' },
  { name: 'Groceries', icon: 'ShoppingCart', color: '#22c55e' },
  { name: 'Transport', icon: 'Car', color: '#3b82f6' },
  { name: 'Housing', icon: 'Home', color: '#8b5cf6' },
  { name: 'Entertainment', icon: 'Clapperboard', color: '#ec4899' },
  { name: 'Health', icon: 'HeartPulse', color: '#ef4444' },
  { name: 'Shopping', icon: 'ShoppingBag', color: '#14b8a6' },
  { name: 'Education', icon: 'GraduationCap', color: '#6366f1' },
  { name: 'Travel', icon: 'Plane', color: '#06b6d4' },
  { name: 'Other', icon: 'MoreHorizontal', color: '#64748b' },
];

export const DEFAULT_INCOME_CATEGORIES: Omit<CategoryInput, 'type'>[] = [
  { name: 'Salary', icon: 'Briefcase', color: '#22c55e' },
  { name: 'Freelance', icon: 'Laptop', color: '#3b82f6' },
  { name: 'Investments', icon: 'TrendingUp', color: '#8b5cf6' },
  { name: 'Gifts', icon: 'Gift', color: '#ec4899' },
  { name: 'Other Income', icon: 'Plus', color: '#64748b' },
];

export const CATEGORY_ICONS = [
  'Tag', 'UtensilsCrossed', 'ShoppingCart', 'Car', 'Home', 'Clapperboard',
  'HeartPulse', 'ShoppingBag', 'GraduationCap', 'Plane', 'Briefcase',
  'Laptop', 'TrendingUp', 'Gift', 'Plus', 'MoreHorizontal', 'Coffee',
  'Bus', 'Bike', 'Dumbbell', 'Book', 'Smartphone', 'Zap', 'PiggyBank',
  'CreditCard', 'Wallet', 'Receipt', 'Droplet', 'Wifi', 'Fuel',
];

export const CATEGORY_COLORS = [
  '#f97316', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444',
  '#14b8a6', '#6366f1', '#06b6d4', '#64748b', '#eab308', '#f43f5e',
  '#84cc16', '#0ea5e9', '#a855f7', '#d946ef',
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonth(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date + 'T00:00:00') : date;
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function getMonthStart(date: Date = new Date()): string {
  return new Date(date.getFullYear(), date.getMonth(), 1).toISOString().slice(0, 10);
}

export function getMonthEnd(date: Date = new Date()): string {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().slice(0, 10);
}
