export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
  description: string | null;
  created_at: string;
}

export interface TransactionFormData {
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
  description?: string;
}

export interface CategorySummary {
  category: string;
  amount: number;
  percentage: number;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  incomeByCategory: CategorySummary[];
  expensesByCategory: CategorySummary[];
}
