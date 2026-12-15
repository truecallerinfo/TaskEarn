// Powered by OnSpace.AI
import React, { createContext, useState, useCallback, ReactNode } from 'react';
import { supabase } from '../services/supabase';
import { Transaction, WithdrawalRequest, mapDbTransaction, mapDbWithdrawal } from '../services/types';

interface WalletContextType {
  transactions: Transaction[];
  withdrawalRequests: WithdrawalRequest[];
  loadUserTransactions: (userId: string) => Promise<void>;
  loadWithdrawalRequests: (adminMode?: boolean, userId?: string) => Promise<void>;
  getUserTransactions: (userId: string) => Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  requestWithdrawal: (
    userId: string, userName: string, amount: number, method: string, account: string
  ) => Promise<{ success: boolean; error?: string }>;
  approveWithdrawal: (id: string, userId: string, amount: number) => Promise<void>;
  rejectWithdrawal: (id: string, reason: string) => Promise<void>;
}

export const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);

  const loadUserTransactions = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (data) setTransactions(data.map(mapDbTransaction));
  }, []);

  const loadWithdrawalRequests = useCallback(async (adminMode = false, userId?: string) => {
    let query = supabase.from('withdrawal_requests').select('*').order('requested_at', { ascending: false });
    if (!adminMode && userId) query = query.eq('user_id', userId);
    const { data } = await query;
    if (data) setWithdrawalRequests(data.map(mapDbWithdrawal));
  }, []);

  const getUserTransactions = (userId: string) =>
    transactions.filter(t => t.userId === userId);

  const addTransaction = async (txData: Omit<Transaction, 'id' | 'createdAt'>) => {
    const { data } = await supabase.from('transactions').insert({
      user_id: txData.userId,
      type: txData.type,
      amount: txData.amount,
      description: txData.description,
      status: txData.status,
      task_id: txData.taskId || null,
      withdrawal_method: txData.withdrawalMethod || null,
      withdrawal_account: txData.withdrawalAccount || null,
    }).select().single();
    if (data) setTransactions(prev => [mapDbTransaction(data), ...prev]);
  };

  const requestWithdrawal = async (
    userId: string, userName: string, amount: number, method: string, account: string
  ) => {
    if (amount < 5) return { success: false, error: 'Minimum withdrawal amount is $5.00' };

    const { data, error } = await supabase.from('withdrawal_requests').insert({
      user_id: userId,
      user_name: userName,
      amount,
      method,
      account,
      status: 'pending',
    }).select().single();

    if (error) return { success: false, error: error.message };

    await addTransaction({
      userId,
      type: 'withdrawal',
      amount: -amount,
      description: `Withdrawal request via ${method}`,
      status: 'pending',
      withdrawalMethod: method,
      withdrawalAccount: account,
    });

    if (data) setWithdrawalRequests(prev => [mapDbWithdrawal(data), ...prev]);
    return { success: true };
  };

  const approveWithdrawal = async (id: string, userId: string, amount: number) => {
    const now = new Date().toISOString();
    await supabase.from('withdrawal_requests').update({
      status: 'approved',
      processed_at: now,
    }).eq('id', id);

    // Update transaction status
    await supabase.from('transactions').update({ status: 'approved' })
      .eq('user_id', userId)
      .eq('type', 'withdrawal')
      .eq('status', 'pending');

    setWithdrawalRequests(prev => prev.map(w =>
      w.id === id ? { ...w, status: 'approved' as const, processedAt: now } : w
    ));
  };

  const rejectWithdrawal = async (id: string, reason: string) => {
    await supabase.from('withdrawal_requests').update({
      status: 'rejected',
      rejection_reason: reason,
    }).eq('id', id);
    setWithdrawalRequests(prev => prev.map(w =>
      w.id === id ? { ...w, status: 'rejected' as const, rejectionReason: reason } : w
    ));
  };

  return (
    <WalletContext.Provider value={{
      transactions, withdrawalRequests,
      loadUserTransactions, loadWithdrawalRequests,
      getUserTransactions, addTransaction,
      requestWithdrawal, approveWithdrawal, rejectWithdrawal,
    }}>
      {children}
    </WalletContext.Provider>
  );
}
