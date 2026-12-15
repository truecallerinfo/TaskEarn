// Powered by OnSpace.AI
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { useWallet } from '../../hooks/useWallet';
import { Badge } from '../../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadow } from '../../constants/theme';
import { Transaction } from '../../services/types';

const txTypeConfig: Record<string, { icon: string; color: string }> = {
  earning: { icon: 'task-alt', color: Colors.success },
  bonus: { icon: 'star', color: Colors.accent },
  referral: { icon: 'people', color: Colors.secondary },
  withdrawal: { icon: 'arrow-upward', color: Colors.error },
};

function TxItem({ tx }: { tx: Transaction }) {
  const config = txTypeConfig[tx.type] || { icon: 'payment', color: Colors.primary };
  const isCredit = tx.amount > 0;
  const date = new Date(tx.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return (
    <View style={txStyles.item}>
      <View style={[txStyles.iconBg, { backgroundColor: config.color + '18' }]}>
        <MaterialIcons name={config.icon as any} size={20} color={config.color} />
      </View>
      <View style={txStyles.content}>
        <Text style={txStyles.desc} numberOfLines={1}>{tx.description}</Text>
        <View style={txStyles.meta}>
          <Text style={txStyles.date}>{date}</Text>
          <Badge label={tx.status} variant={tx.status === 'approved' ? 'success' : tx.status === 'pending' ? 'warning' : 'error'} size="sm" />
        </View>
      </View>
      <Text style={[txStyles.amount, { color: isCredit ? Colors.success : Colors.error }]}>
        {isCredit ? '+' : ''}{tx.amount.toFixed(2)}
      </Text>
    </View>
  );
}
const txStyles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: BorderRadius.lg, ...Shadow.sm },
  iconBg: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  content: { flex: 1, gap: 4 },
  desc: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  date: { fontSize: FontSize.xs, color: Colors.textMuted },
  amount: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, flexShrink: 0 },
});

const FILTERS = ['All', 'Earnings', 'Bonuses', 'Withdrawals'];

export default function WalletScreen() {
  const { user } = useAuth();
  const { getUserTransactions, loadUserTransactions } = useWallet();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    if (user) loadUserTransactions(user.id);
  }, [user?.id]);

  if (!user) return null;

  const allTx = getUserTransactions(user.id);
  const filtered = allTx.filter(tx => {
    if (filter === 'Earnings') return tx.type === 'earning';
    if (filter === 'Bonuses') return tx.type === 'bonus' || tx.type === 'referral';
    if (filter === 'Withdrawals') return tx.type === 'withdrawal';
    return true;
  });
  const totalWithdrawn = allTx.filter(t => t.type === 'withdrawal' && t.status === 'approved').reduce((s, t) => s + Math.abs(t.amount), 0);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
              <Text style={styles.headerTitle}>My Wallet</Text>
              <View style={styles.walletCard}>
                <Text style={styles.balanceLabel}>Total Balance</Text>
                <Text style={styles.balanceAmt}>${user.balance.toFixed(2)}</Text>
                <View style={styles.miniStats}>
                  <View style={styles.miniStat}>
                    <Text style={styles.miniStatVal}>${user.totalEarned.toFixed(2)}</Text>
                    <Text style={styles.miniStatLabel}>Total Earned</Text>
                  </View>
                  <View style={styles.miniDivider} />
                  <View style={styles.miniStat}>
                    <Text style={styles.miniStatVal}>${user.pendingBalance.toFixed(2)}</Text>
                    <Text style={styles.miniStatLabel}>Pending</Text>
                  </View>
                  <View style={styles.miniDivider} />
                  <View style={styles.miniStat}>
                    <Text style={styles.miniStatVal}>${totalWithdrawn.toFixed(2)}</Text>
                    <Text style={styles.miniStatLabel}>Withdrawn</Text>
                  </View>
                </View>
                <Pressable style={styles.withdrawBtn} onPress={() => router.push('/withdraw')}>
                  <MaterialIcons name="arrow-upward" size={18} color="#fff" />
                  <Text style={styles.withdrawBtnText}>Withdraw Funds</Text>
                </Pressable>
              </View>
            </View>
            <View style={styles.filterRow}>
              {FILTERS.map(f => (
                <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filterTab, filter === f && styles.filterTabActive]}>
                  <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>{f}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.listHeader}>Transaction History</Text>
          </>
        }
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm }}>
            <TxItem tx={item} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialIcons name="receipt-long" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No transactions yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl },
  headerTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: '#fff', marginBottom: Spacing.md },
  walletCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, padding: Spacing.xl, ...Shadow.lg, gap: Spacing.md },
  balanceLabel: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.medium },
  balanceAmt: { fontSize: 40, fontWeight: FontWeight.extrabold, color: Colors.textPrimary },
  miniStats: { flexDirection: 'row', alignItems: 'center' },
  miniStat: { flex: 1, alignItems: 'center', gap: 2 },
  miniStatVal: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  miniStatLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  miniDivider: { width: 1, height: 32, backgroundColor: Colors.border },
  withdrawBtn: { backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  withdrawBtnText: { color: '#fff', fontWeight: FontWeight.semibold, fontSize: FontSize.md },
  filterRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginTop: -20, marginBottom: Spacing.md },
  filterTab: { flex: 1, paddingVertical: 8, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  filterTabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterTabText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold, color: Colors.textSecondary },
  filterTabTextActive: { color: '#fff' },
  listHeader: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm, fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  empty: { alignItems: 'center', paddingTop: 60, gap: Spacing.md },
  emptyText: { fontSize: FontSize.md, color: Colors.textMuted },
});
