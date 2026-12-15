// Powered by OnSpace.AI
import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '../services/supabase';
import { User, mapDbUser } from '../services/types';
import { LEVEL_CONFIG } from '../constants/config';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, referralCode?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
  claimDailyBonus: () => Promise<{ claimed: boolean; amount: number; streak: number }>;
  allUsers: User[];
  loadAllUsers: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  const fetchUserProfile = useCallback(async (userId: string): Promise<User | null> => {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error || !data) return null;
    return mapDbUser(data);
  }, []);

  useEffect(() => {
    // Listen to auth state
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const profile = await fetchUserProfile(session.user.id);
        setUser(profile);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });
    return () => subscription.unsubscribe();
  }, [fetchUserProfile]);

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: error.message };
    if (data.user) {
      const profile = await fetchUserProfile(data.user.id);
      setUser(profile);
    }
    return { success: true };
  };

  const register = async (name: string, email: string, password: string, referralCode?: string) => {
    // Check referral code if provided
    let referrerId: string | null = null;
    if (referralCode?.trim()) {
      const { data: referrer } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('referral_code', referralCode.trim().toUpperCase())
        .single();
      if (referrer) referrerId = referrer.id;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: name,
          username: name.toLowerCase().replace(/\s/g, '_'),
        },
      },
    });

    if (error) return { success: false, error: error.message };
    if (!data.user) return { success: false, error: 'Registration failed' };

    // Wait briefly for trigger to create profile
    await new Promise(r => setTimeout(r, 800));

    // Apply referral bonus and link
    if (referrerId) {
      await supabase.from('user_profiles').update({
        referred_by: referrerId,
        balance: 0.50,
        total_earned: 0.50,
      }).eq('id', data.user.id);

      // Reward referrer
      const { data: referrerProfile } = await supabase
        .from('user_profiles')
        .select('balance, total_earned, referral_count')
        .eq('id', referrerId)
        .single();
      if (referrerProfile) {
        await supabase.from('user_profiles').update({
          balance: (parseFloat(referrerProfile.balance) || 0) + 0.50,
          total_earned: (parseFloat(referrerProfile.total_earned) || 0) + 0.50,
          referral_count: (referrerProfile.referral_count || 0) + 1,
        }).eq('id', referrerId);

        // Notify referrer
        await supabase.from('notifications').insert({
          user_id: referrerId,
          title: 'New Referral Bonus!',
          message: `${name} joined using your referral link. You earned $0.50!`,
          type: 'referral',
        });
      }
    }

    const profile = await fetchUserProfile(data.user.id);
    setUser(profile);
    return { success: true };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setAllUsers([]);
  };

  const refreshUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const profile = await fetchUserProfile(session.user.id);
      setUser(profile);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    const dbUpdates: Record<string, any> = {};
    if (updates.balance !== undefined) dbUpdates.balance = updates.balance;
    if (updates.pendingBalance !== undefined) dbUpdates.pending_balance = updates.pendingBalance;
    if (updates.totalEarned !== undefined) dbUpdates.total_earned = updates.totalEarned;
    if (updates.completedTasks !== undefined) dbUpdates.completed_tasks = updates.completedTasks;
    if (updates.level !== undefined) dbUpdates.level = updates.level;
    if (updates.streak !== undefined) dbUpdates.streak = updates.streak;
    if (updates.lastBonusDate !== undefined) dbUpdates.last_bonus_date = updates.lastBonusDate;
    if (updates.referralCount !== undefined) dbUpdates.referral_count = updates.referralCount;
    if (updates.avatar !== undefined) dbUpdates.avatar = updates.avatar;

    await supabase.from('user_profiles').update(dbUpdates).eq('id', user.id);
    setUser(prev => prev ? { ...prev, ...updates } : prev);
  };

  const claimDailyBonus = async () => {
    if (!user) return { claimed: false, amount: 0, streak: 0 };
    const today = new Date().toISOString().split('T')[0];
    if (user.lastBonusDate === today) {
      return { claimed: false, amount: 0, streak: user.streak };
    }
    const newStreak = user.streak + 1;
    let amount = 0.10;
    if (newStreak % 30 === 0) amount = 5.00;
    else if (newStreak % 7 === 0) amount = 1.00;

    const newBalance = user.balance + amount;
    const newTotalEarned = user.totalEarned + amount;
    await supabase.from('user_profiles').update({
      balance: newBalance,
      total_earned: newTotalEarned,
      streak: newStreak,
      last_bonus_date: today,
    }).eq('id', user.id);

    await supabase.from('transactions').insert({
      user_id: user.id,
      type: 'bonus',
      amount: amount,
      description: `Daily login bonus — Day ${newStreak} streak`,
      status: 'approved',
    });

    await supabase.from('notifications').insert({
      user_id: user.id,
      title: 'Daily Bonus Claimed!',
      message: `You earned $${amount.toFixed(2)} bonus! Streak: ${newStreak} days.`,
      type: 'bonus',
    });

    setUser(prev => prev ? {
      ...prev,
      balance: newBalance,
      totalEarned: newTotalEarned,
      streak: newStreak,
      lastBonusDate: today,
    } : prev);

    return { claimed: true, amount, streak: newStreak };
  };

  const loadAllUsers = async () => {
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .order('total_earned', { ascending: false });
    if (data) setAllUsers(data.map(mapDbUser));
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      updateUser,
      refreshUser,
      claimDailyBonus,
      allUsers,
      loadAllUsers,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
