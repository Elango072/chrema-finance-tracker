export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Others',
] as const;

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Gifts',
  'Others',
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': 'hsl(var(--chart-1))',
  'Transportation': 'hsl(var(--chart-2))',
  'Entertainment': 'hsl(var(--chart-3))',
  'Shopping': 'hsl(var(--chart-4))',
  'Bills & Utilities': 'hsl(var(--chart-5))',
  'Healthcare': 'hsl(0, 84%, 60%)',
  'Education': 'hsl(280, 65%, 60%)',
  'Others': 'hsl(215, 16%, 47%)',
  'Salary': 'hsl(var(--income))',
  'Freelance': 'hsl(var(--chart-2))',
  'Investment': 'hsl(var(--chart-3))',
  'Gifts': 'hsl(var(--chart-4))',
};
