import { supabase } from './supabase';
import type { Transaction, TransactionFormData } from '@/types';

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
