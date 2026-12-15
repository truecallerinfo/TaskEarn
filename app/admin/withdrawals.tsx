// Powered by OnSpace.AI
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlert } from '@/template';
import { useWallet } from '../../hooks/useWallet';
import { useNotifications } from '../../hooks/useNotifications';
import { Badge } from '../../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { WithdrawalRequest } from '../../services/types';
import { supabase } from '../../services/supabase';

const methodIcons: Record<string, string> = { bkash: 'phone-android', nagad: 'phone-android', paypal: 'email' };

export default function AdminWithdrawalsScreen() {
  const { withdrawalRequests, approveWithdrawal, rejectWithdrawal, loadWithdrawalRequests } = useWallet();
  const { addNotification } = useNotifications();
  const { showAlert } = useAlert();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => { loadWithdrawalRequests(true); }, []);

  const filtered = withdrawalRequests.filter(w => w.status === filter);
  const totalPending = withdrawalRequests.filter(w => w.status === 'pending').reduce((s, w) => s + w.amount, 0);

  const handleApprove = (wr: WithdrawalRequest) => {
    showAlert('Approve Withdrawal', `Send $${wr.amount.toFixed(2)} to ${wr.userName} via ${wr.method} (${wr.account})?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve', onPress: async () => {
          await approveWithdrawal(wr.id, wr.userId, wr.amount);
          await addNotification({
            userId: wr.userId,
            title: 'Withdrawal Approved!',
            message: `Your $${wr.amount.toFixed(2)} withdrawal via ${wr.method} has been processed successfully.`,
            type: 'success',
          });
        },
      },
    ]);
  };

  const handleReject = (wr: WithdrawalRequest) => {
    showAlert('Reject Withdrawal', `Reject $${wr.amount.toFixed(2)} request from ${wr.userName}? Their balance will be refunded.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject', style: 'destructive', onPress: async () => {
          await rejectWithdrawal(wr.id, 'Rejected by admin');
          // Refund balance to user
          const { data: profile } = await supabase
            .from('user_profiles').select('balance').eq('id', wr.userId).single();
          if (profile) {
            await supabase.from('user_profiles').update({
              balance: (parseFloat(profile.balance) || 0) + wr.amount,
            }).eq('id', wr.userId);
          }
          await addNotification({
            userId: wr.userId,
            title: 'Withdrawal Rejected',
            message: `Your $${wr.amount.toFixed(2)} withdrawal was rejected. Your balance has been refunded.`,
            type: 'warning',
          });
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: WithdrawalRequest }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{item.userName.charAt(0)}</Text></View>
          <View>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.date}>{new Date(item.requestedAt).toLocaleDateString()}</Text>
          </View>
        </View>
        <Text style={styles.amount}>${item.amount.toFixed(2)}</Text>
      </View>
      <View style={styles.methodRow}>
        <MaterialIcons name={(methodIcons[item.method] || 'payment') as any} size={16} color="#a78bfa" />
        <Text style={styles.method}>{item.method.toUpperCase()}</Text>
        <Text style={styles.account}>{item.account}</Text>
      </View>
      <View style={styles.footer}>
        <Badge label={item.status} variant={item.status === 'approved' ? 'success' : item.status === 'pending' ? 'warning' : 'error'} />
        {item.status === 'pending' ? (
          <View style={styles.actions}>
            <Pressable style={styles.rejectBtn} onPress={() => handleReject(item)}>
              <Text style={styles.rejectText}>Reject</Text>
            </Pressable>
            <Pressable style={styles.approveBtn} onPress={() => handleApprove(item)}>
              <MaterialIcons name="check" size={16} color="#fff" />
              <Text style={styles.approveText}>Approve & Pay</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>Withdrawals</Text>
        {filter === 'pending' && totalPending > 0 ? (
          <Text style={styles.pendingTotal}>Total pending: ${totalPending.toFixed(2)}</Text>
        ) : null}
        <View style={styles.tabs}>
          {(['pending', 'approved', 'rejected'] as const).map(f => (
            <Pressable key={f} onPress={() => setFilter(f)} style={[styles.tab, filter === f && styles.tabActive]}>
              <Text style={[styles.tabText, filter === f && styles.tabTextActive]}>{f.charAt(0).toUpperCase() + f.slice(1)}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialIcons name="payments" size={48} color="#6B7280" />
            <Text style={styles.emptyText}>No {filter} withdrawals</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0e17' },
  header: { backgroundColor: '#1e1b4b', padding: Spacing.lg, paddingBottom: Spacing.md, gap: Spacing.sm },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: '#fff' },
  pendingTotal: { fontSize: FontSize.sm, color: Colors.warning, fontWeight: FontWeight.medium },
  tabs: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: BorderRadius.full, padding: 3 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: BorderRadius.full, alignItems: 'center' },
  tabActive: { backgroundColor: '#a78bfa' },
  tabText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: 'rgba(255,255,255,0.6)' },
  tabTextActive: { color: '#fff' },
  list: { padding: Spacing.lg, paddingBottom: 100 },
  card: { backgroundColor: '#1e1b4b', borderRadius: BorderRadius.lg, padding: Spacing.md, gap: Spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary + '30', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: Colors.primary, fontWeight: FontWeight.bold },
  userName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: '#e2e8f0' },
  date: { fontSize: FontSize.xs, color: '#6B7280' },
  amount: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.success },
  methodRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: BorderRadius.md, padding: Spacing.sm },
  method: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: '#a78bfa' },
  account: { fontSize: FontSize.sm, color: '#94A3B8', flex: 1 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actions: { flexDirection: 'row', gap: Spacing.sm },
  rejectBtn: { borderWidth: 1, borderColor: Colors.error, borderRadius: BorderRadius.md, paddingVertical: 6, paddingHorizontal: 12 },
  rejectText: { fontSize: FontSize.sm, color: Colors.error, fontWeight: FontWeight.semibold },
  approveBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.success, borderRadius: BorderRadius.md, paddingVertical: 6, paddingHorizontal: 12 },
  approveText: { fontSize: FontSize.sm, color: '#fff', fontWeight: FontWeight.semibold },
  empty: { alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { fontSize: FontSize.md, color: '#6B7280' },
});
