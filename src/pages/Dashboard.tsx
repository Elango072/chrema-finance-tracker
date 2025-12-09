import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { TransactionForm } from '@/components/finance/TransactionForm';
import { SummaryCards } from '@/components/finance/SummaryCards';
import { CategoryChart } from '@/components/finance/CategoryChart';
import { TransactionList } from '@/components/finance/TransactionList';
import { AIInsights } from '@/components/finance/AIInsights';
import { DateRangeFilter } from '@/components/finance/DateRangeFilter';
import { BillReminders } from '@/components/finance/BillReminders';
import { GoalsTracker } from '@/components/finance/GoalsTracker';
import { RewardsDisplay } from '@/components/finance/RewardsDisplay';
import { BillManager } from '@/components/finance/BillManager';
import { transactionApi } from '@/db/api';
import { calculateFinancialSummary, getDateRange } from '@/lib/financial-utils';
import type { Transaction } from '@/types';

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year' | 'all'>('month');

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      const { startDate, endDate } = getDateRange(selectedPeriod);
      const data = await transactionApi.getAll(startDate, endDate);
      setTransactions(data);
    } catch (error) {
      console.error('Error loading transactions:', error);
      toast.error('Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [selectedPeriod]);

  const summary = calculateFinancialSummary(transactions);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Personal Finance Tracker - Dashboard</title>
        <meta name="description" content="Track your income and expenses with intelligent insights" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Personal Finance Tracker</h1>
              <p className="text-muted-foreground">
                Manage your finances with intelligent insights and recommendations
              </p>
            </div>
            <ThemeToggle />
          </div>

          <div className="space-y-6">
            <DateRangeFilter
              selectedPeriod={selectedPeriod}
              onPeriodChange={setSelectedPeriod}
            />

            <BillReminders />

            <SummaryCards summary={summary} />

            <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
              <GoalsTracker />
              <RewardsDisplay />
            </div>

            <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
              <TransactionForm onSuccess={loadTransactions} />
              <AIInsights summary={summary} transactions={transactions} />
            </div>

            <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
              <CategoryChart
                title="Expense Breakdown"
                description="Distribution of expenses by category"
                data={summary.expensesByCategory}
              />
              <CategoryChart
                title="Income Sources"
                description="Distribution of income by source"
                data={summary.incomeByCategory}
              />
            </div>

            <BillManager />

            <TransactionList
              transactions={transactions}
              onTransactionDeleted={loadTransactions}
            />
          </div>
        </div>
      </div>
    </>
  );
}
