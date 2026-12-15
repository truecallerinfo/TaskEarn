// Powered by OnSpace.AI
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlert } from '@/template';
import { useTasks } from '../../hooks/useTasks';
import { useAuth } from '../../hooks/useAuth';
import { useWallet } from '../../hooks/useWallet';
import { useNotifications } from '../../hooks/useNotifications';
import { Badge } from '../../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { Submission } from '../../services/types';
import { supabase } from '../../services/supabase';

export default function AdminSubmissionsScreen() {
  const { submissions, approveSubmission, rejectSubmission, loadSubmissions } = useTasks();
  const { addTransaction } = useWallet();
  const { addNotification } = useNotifications();
  const { showAlert } = useAlert();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => { loadSubmissions(); }, []);

  const filtered = submissions.filter(s => s.status === filter);

  const handleApprove = (sub: Submission) => {
    showAlert('Approve Submission', `Approve submission from ${sub.userName} and pay $${sub.reward.toFixed(2)}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve', onPress: async () => {
          await approveSubmission(sub.id);
          // Credit user balance
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('balance, total_earned, pending_balance')
            .eq('id', sub.userId)
            .single();
          if (profile) {
            await supabase.from('user_profiles').update({
              balance: (parseFloat(profile.balance) || 0) + sub.reward,
              total_earned: (parseFloat(profile.total_earned) || 0) + sub.reward,
              pending_balance: Math.max(0, (parseFloat(profile.pending_balance) || 0) - sub.reward),
            }).eq('id', sub.userId);
          }
          // Update transaction status
          await supabase.from('transactions').update({ status: 'approved' })
            .eq('user_id', sub.userId).eq('task_id', sub.taskId).eq('status', 'pending');

          await addNotification({
            userId: sub.userId,
            title: 'Submission Approved!',
            message: `Your submission was approved. $${sub.reward.toFixed(2)} added to your wallet.`,
            type: 'success',
          });
        },
      },
    ]);
  };

  const handleReject = (sub: Submission) => {
    showAlert('Reject Submission', 'Reject this submission?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject', style: 'destructive', onPress: async () => {
          await rejectSubmission(sub.id, 'Proof did not meet requirements');
          // Restore pending balance
          const { data: profile } = await supabase
            .from('user_profiles').select('pending_balance').eq('id', sub.userId).single();
          if (profile) {
            await supabase.from('user_profiles').update({
              pending_balance: Math.max(0, (parseFloat(profile.pending_balance) || 0) - sub.reward),
            }).eq('id', sub.userId);
          }
          await addNotification({
            userId: sub.userId,
            title: 'Submission Rejected',
            message: 'Your submission did not meet the requirements. Please review and try again.',
            type: 'warning',
          });
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Submission }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{item.userName.charAt(0)}</Text></View>
          <View>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.submittedAt}>{new Date(item.submittedAt).toLocaleDateString()}</Text>
          </View>
        </View>
        <View style={styles.rewardBadge}><Text style={styles.rewardText}>${item.reward.toFixed(2)}</Text></View>
      </View>
      <View style={styles.proofSection}>
        <Text style={styles.proofLabel}>Proof ({item.proofType})</Text>
        <Text style={styles.proofContent} numberOfLines={3}>{item.proofContent}</Text>
      </View>
      <View style={styles.statusRow}>
        <Badge label={item.status} variant={item.status === 'approved' ? 'success' : item.status === 'pending' ? 'warning' : 'error'} />
        {item.status === 'pending' ? (
          <View style={styles.actions}>
            <Pressable style={styles.rejectBtn} onPress={() => handleReject(item)}>
              <MaterialIcons name="close" size={18} color={Colors.error} />
              <Text style={styles.rejectText}>Reject</Text>
            </Pressable>
            <Pressable style={styles.approveBtn} onPress={() => handleApprove(item)}>
              <MaterialIcons name="check" size={18} color="#fff" />
              <Text style={styles.approveText}>Approve</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>Submissions</Text>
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
            <MaterialIcons name="inbox" size={48} color="#6B7280" />
            <Text style={styles.emptyText}>No {filter} submissions</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0e17' },
  header: { backgroundColor: '#1e1b4b', padding: Spacing.lg, paddingBottom: Spacing.md, gap: Spacing.md },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: '#fff' },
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
  submittedAt: { fontSize: FontSize.xs, color: '#6B7280' },
  rewardBadge: { backgroundColor: Colors.primary + '25', borderRadius: BorderRadius.full, paddingHorizontal: 12, paddingVertical: 4 },
  rewardText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary },
  proofSection: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: BorderRadius.md, padding: Spacing.md, gap: 6 },
  proofLabel: { fontSize: FontSize.xs, color: '#6B7280', fontWeight: FontWeight.semibold, textTransform: 'uppercase' },
  proofContent: { fontSize: FontSize.sm, color: '#cbd5e1', lineHeight: 20 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actions: { flexDirection: 'row', gap: Spacing.sm },
  rejectBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: Colors.error, borderRadius: BorderRadius.md, paddingVertical: 6, paddingHorizontal: 12 },
  rejectText: { fontSize: FontSize.sm, color: Colors.error, fontWeight: FontWeight.semibold },
  approveBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.success, borderRadius: BorderRadius.md, paddingVertical: 6, paddingHorizontal: 12 },
  approveText: { fontSize: FontSize.sm, color: '#fff', fontWeight: FontWeight.semibold },
  empty: { alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { fontSize: FontSize.md, color: '#6B7280' },
});
