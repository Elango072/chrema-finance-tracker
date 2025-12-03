# Code Reference Guide

## 🎨 Design System Files

### src/index.css
Premium color system with light and dark mode support. All colors defined as HSL values for consistency.

### tailwind.config.js
Tailwind configuration with custom color tokens, animations, and responsive breakpoints.

## 🧩 Core Components

### src/pages/Dashboard.tsx
Main dashboard page that assembles all components. Includes:
- Theme toggle in header
- Date range filter
- Summary cards
- Transaction form
- AI insights
- Category charts
- Transaction list

### src/components/finance/TransactionForm.tsx
Form for adding income and expenses with:
- Tab-based interface (Income/Expense)
- Category selection
- Amount input (INR)
- Date picker
- Description field
- Form validation with Zod

### src/components/finance/SummaryCards.tsx
Three cards displaying:
- Total Income (green)
- Total Expenses (red)
- Net Balance (blue)

### src/components/finance/CategoryChart.tsx
Recharts pie chart component for visualizing:
- Expense breakdown by category
- Income sources distribution
- Color-coded segments
- Percentage labels

### src/components/finance/TransactionList.tsx
Table displaying all transactions with:
- Date, category, description, amount
- Delete button for each transaction
- Badge indicators for transaction type
- Responsive design

### src/components/finance/AIInsights.tsx
AI-powered recommendations component:
- Generate button to trigger AI analysis
- Loading state with spinner
- Markdown rendering of recommendations
- Regenerate functionality

### src/components/finance/DateRangeFilter.tsx
Time period selector with options:
- Last Week
- Last Month
- Last Year
- All Time

### src/components/common/ThemeToggle.tsx
Dark mode toggle button with:
- Sun/Moon icons
- Smooth transitions
- Persistent theme storage

## 🔧 Utility Files

### src/lib/financial-utils.ts
```typescript
// Calculate financial summary from transactions
calculateFinancialSummary(transactions: Transaction[]): FinancialSummary

// Format number as INR currency
formatCurrency(amount: number): string

// Format date for display
formatDate(date: string): string

// Get date range for filtering
getDateRange(period: 'week' | 'month' | 'year' | 'all'): { startDate: string, endDate: string }

// Group transactions by category
groupByCategory(transactions: Transaction[]): CategorySummary[]
```

### src/lib/constants.ts
```typescript
// Expense categories with colors
EXPENSE_CATEGORIES: Array<{ value: string, label: string, color: string }>

// Income categories with colors
INCOME_CATEGORIES: Array<{ value: string, label: string, color: string }>
```

## 🗄️ Database Files

### src/db/supabase.ts
Supabase client initialization using environment variables.

### src/db/api.ts
```typescript
export const transactionApi = {
  // Get all transactions with optional date filtering
  getAll: (startDate?: string, endDate?: string): Promise<Transaction[]>
  
  // Create new transaction
  create: (data: TransactionFormData): Promise<Transaction>
  
  // Delete transaction by ID
  delete: (id: string): Promise<void>
}
```

### supabase/migrations/20250101000000_create_transactions.sql
Database schema with:
- transactions table
- transaction_type ENUM
- Indexes for performance
- No RLS (public access)

## 🤖 AI Service

### src/services/ai-service.ts
```typescript
// Generate AI-powered savings recommendations
generateSavingsRecommendations(
  summary: FinancialSummary,
  transactions: Transaction[]
): Promise<string>
```

Uses Large Language Model API (Gemini 2.5 Flash) to analyze spending patterns and provide personalized advice.

## 🎣 Custom Hooks

### src/hooks/use-theme.ts
```typescript
// Theme management hook
useTheme(): {
  theme: 'light' | 'dark' | 'system',
  setTheme: (theme: Theme) => void
}
```

## 📝 Type Definitions

### src/types/index.ts
```typescript
// Transaction type
interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  date: string;
  description?: string;
  created_at: string;
}

// Form data type
interface TransactionFormData {
  type: 'income' | 'expense';
  category: string;
  amount: number;
  date: string;
  description?: string;
}

// Category summary type
interface CategorySummary {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

// Financial summary type
interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  expensesByCategory: CategorySummary[];
  incomeByCategory: CategorySummary[];
}
```

## 🎯 Key Features Implementation

### Currency Format (INR)
```typescript
// In src/lib/financial-utils.ts
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}
```

### Dark Mode Toggle
```typescript
// In src/components/common/ThemeToggle.tsx
const { theme, setTheme } = useTheme();
<Button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
  <Sun className="dark:scale-0" />
  <Moon className="dark:scale-100" />
</Button>
```

### Date Range Filtering
```typescript
// In src/lib/financial-utils.ts
export function getDateRange(period: string) {
  const now = new Date();
  let startDate = new Date();
  
  switch (period) {
    case 'week': startDate.setDate(now.getDate() - 7); break;
    case 'month': startDate.setMonth(now.getMonth() - 1); break;
    case 'year': startDate.setFullYear(now.getFullYear() - 1); break;
    case 'all': startDate = new Date('2000-01-01'); break;
  }
  
  return { startDate: startDate.toISOString(), endDate: now.toISOString() };
}
```

### AI Recommendations
```typescript
// In src/services/ai-service.ts
const prompt = `Analyze financial data and provide recommendations...
Total Income: ₹${summary.totalIncome}
Total Expenses: ₹${summary.totalExpenses}
...`;

const response = await fetch('https://api.miaoda.tech/api/miaoda/llm/chat', {
  method: 'POST',
  body: JSON.stringify({ messages: [{ role: 'user', content: prompt }] })
});
```

## 🎨 Styling Patterns

### Using Semantic Tokens
```jsx
// ✅ Correct - Use semantic tokens
<div className="bg-primary text-primary-foreground">
<div className="bg-card text-card-foreground">
<div className="text-income">Income</div>
<div className="text-expense">Expense</div>

// ❌ Wrong - Don't use direct Tailwind colors
<div className="bg-blue-500 text-white">
<div className="text-green-600">
```

### Responsive Design
```jsx
// Mobile-first with desktop adaptation
<div className="grid-cols-1 xl:grid-cols-2">
<div className="text-xl max-sm:text-lg">
<div className="p-4 xl:p-8">
```

### Dark Mode Support
```jsx
// Automatic with semantic tokens
<div className="bg-background text-foreground">
<Card className="bg-card text-card-foreground">
```

## 🔐 Environment Variables

```env
# Required for the application
VITE_APP_ID=app-7ze8yd5txvr5
VITE_SUPABASE_URL=https://pfnzywsseahdfbjliedm.supabase.co
VITE_SUPABASE_ANON_KEY=[your-key-here]
```

## 📦 Dependencies

### Core
- react: ^18.3.1
- react-dom: ^18.3.1
- typescript: ^5.6.2

### UI & Styling
- tailwindcss: ^3.4.17
- @radix-ui/*: Various UI primitives
- lucide-react: Icons
- recharts: Charts

### Database & API
- @supabase/supabase-js: ^2.48.1

### Forms & Validation
- react-hook-form: ^7.54.2
- zod: ^3.24.1

### Utilities
- date-fns: Date manipulation
- sonner: Toast notifications
- streamdown: Markdown rendering

---

**All code follows TypeScript best practices and uses modern React patterns**
