import { supabase } from './supabase';
import type { Transaction, TransactionFormData, Goal, GoalFormData, Reward, Bill, BillFormData } from '@/types';

export const transactionApi = {
  async getAll(startDate?: string, endDate?: string): Promise<Transaction[]> {
    let query = supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }

    return Array.isArray(data) ? data : [];
  },

  async getById(id: string): Promise<Transaction | null> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching transaction:', error);
      throw error;
    }

    return data;
  },

  async create(transaction: TransactionFormData): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .insert([
        {
          type: transaction.type,
          category: transaction.category,
          amount: transaction.amount,
          date: transaction.date,
          description: transaction.description || null,
        },
      ])
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }

    if (!data) {
      throw new Error('Failed to create transaction');
    }

    return data;
  },

  async update(id: string, transaction: Partial<TransactionFormData>): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .update(transaction)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }

    if (!data) {
      throw new Error('Failed to update transaction');
    }

    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  },

  async getByType(type: 'income' | 'expense', startDate?: string, endDate?: string): Promise<Transaction[]> {
    let query = supabase
      .from('transactions')
      .select('*')
      .eq('type', type)
      .order('date', { ascending: false });

    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching transactions by type:', error);
      throw error;
    }

    return Array.isArray(data) ? data : [];
  },
};

export const goalApi = {
  async getAll(): Promise<Goal[]> {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching goals:', error);
      throw error;
    }

    return Array.isArray(data) ? data : [];
  },

  async create(goal: GoalFormData): Promise<Goal> {
    const { data, error } = await supabase
      .from('goals')
      .insert([{
        title: goal.title,
        target_amount: goal.target_amount,
        deadline: goal.deadline || null,
        category: goal.category,
        current_amount: 0,
        status: 'active',
      }])
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error creating goal:', error);
      throw error;
    }

    if (!data) {
      throw new Error('Failed to create goal');
    }

    return data;
  },

  async updateProgress(id: string, amount: number): Promise<Goal> {
    const { data: goal } = await supabase
      .from('goals')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!goal) {
      throw new Error('Goal not found');
    }

    const newAmount = Number(goal.current_amount) + amount;
    const updates: Partial<Goal> = { current_amount: newAmount };

    if (newAmount >= Number(goal.target_amount) && goal.status === 'active') {
      updates.status = 'completed';
      updates.completed_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('goals')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error updating goal:', error);
      throw error;
    }

    if (!data) {
      throw new Error('Failed to update goal');
    }

    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('goals')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting goal:', error);
      throw error;
    }
  },
};

export const rewardApi = {
  async getAll(): Promise<Reward[]> {
    const { data, error } = await supabase
      .from('rewards')
      .select('*')
      .order('earned_at', { ascending: false });

    if (error) {
      console.error('Error fetching rewards:', error);
      throw error;
    }

    return Array.isArray(data) ? data : [];
  },

  async create(reward: Omit<Reward, 'id' | 'earned_at'>): Promise<Reward> {
    const { data, error } = await supabase
      .from('rewards')
      .insert([reward])
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error creating reward:', error);
      throw error;
    }

    if (!data) {
      throw new Error('Failed to create reward');
    }

    return data;
  },
};

export const billApi = {
  async getAll(): Promise<Bill[]> {
    const { data, error } = await supabase
      .from('bills')
      .select('*')
      .order('due_date', { ascending: true });

    if (error) {
      console.error('Error fetching bills:', error);
      throw error;
    }

    return Array.isArray(data) ? data : [];
  },

  async getUpcoming(days: number = 7): Promise<Bill[]> {
    const today = new Date().toISOString().split('T')[0];
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);
    const futureDateStr = futureDate.toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('bills')
      .select('*')
      .eq('is_paid', false)
      .gte('due_date', today)
      .lte('due_date', futureDateStr)
      .order('due_date', { ascending: true });

    if (error) {
      console.error('Error fetching upcoming bills:', error);
      throw error;
    }

    return Array.isArray(data) ? data : [];
  },

  async create(bill: BillFormData): Promise<Bill> {
    const { data, error } = await supabase
      .from('bills')
      .insert([{
        name: bill.name,
        amount: bill.amount,
        due_date: bill.due_date,
        category: bill.category,
        recurring: bill.recurring,
        frequency: bill.frequency || 'one-time',
        reminder_days: bill.reminder_days,
        notes: bill.notes || null,
        is_paid: false,
      }])
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error creating bill:', error);
      throw error;
    }

    if (!data) {
      throw new Error('Failed to create bill');
    }

    return data;
  },

  async markAsPaid(id: string): Promise<Bill> {
    const { data, error } = await supabase
      .from('bills')
      .update({ is_paid: true })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error marking bill as paid:', error);
      throw error;
    }

    if (!data) {
      throw new Error('Failed to mark bill as paid');
    }

    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('bills')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting bill:', error);
      throw error;
    }
  },
};
