import type { Transaction, CategorySummary, FinancialSummary } from '@/types';

export function calculateFinancialSummary(transactions: Transaction[]): FinancialSummary {
  const income = transactions.filter(t => t.type === 'income');
  const expenses = transactions.filter(t => t.type === 'expense');

  const totalIncome = income.reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpenses = expenses.reduce((sum, t) => sum + Number(t.amount), 0);
  const netBalance = totalIncome - totalExpenses;

  const incomeByCategory = calculateCategoryBreakdown(income, totalIncome);
  const expensesByCategory = calculateCategoryBreakdown(expenses, totalExpenses);

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    incomeByCategory,
    expensesByCategory,
  };
}

function calculateCategoryBreakdown(transactions: Transaction[], total: number): CategorySummary[] {
  const categoryMap = new Map<string, number>();

  transactions.forEach(t => {
    const current = categoryMap.get(t.category) || 0;
    categoryMap.set(t.category, current + Number(t.amount));
  });

  return Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getDateRange(period: 'week' | 'month' | 'year' | 'all'): { startDate?: string; endDate?: string } {
  const now = new Date();
  const endDate = now.toISOString().split('T')[0];

  if (period === 'all') {
    return {};
  }

  const startDate = new Date(now);

  switch (period) {
    case 'week':
      startDate.setDate(now.getDate() - 7);
      break;
    case 'month':
      startDate.setMonth(now.getMonth() - 1);
      break;
    case 'year':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
  }

  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate,
  };
}
