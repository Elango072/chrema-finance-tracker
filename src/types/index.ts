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

export interface Goal {
  id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  category: string;
  status: 'active' | 'completed' | 'failed';
  created_at: string;
  completed_at: string | null;
}

export interface GoalFormData {
  title: string;
  target_amount: number;
  deadline?: string;
  category: string;
}

export interface Reward {
  id: string;
  goal_id: string | null;
  title: string;
  description: string | null;
  icon: string;
  earned_at: string;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  due_date: string;
  category: string;
  recurring: boolean;
  frequency: 'monthly' | 'quarterly' | 'yearly' | 'one-time' | null;
  reminder_days: number;
  is_paid: boolean;
  notes: string | null;
  created_at: string;
}

export interface BillFormData {
  name: string;
  amount: number;
  due_date: string;
  category: string;
  recurring: boolean;
  frequency?: 'monthly' | 'quarterly' | 'yearly' | 'one-time';
  reminder_days: number;
  notes?: string;
}
