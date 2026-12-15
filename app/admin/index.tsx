// Powered by OnSpace.AI
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useWallet } from '../../hooks/useWallet';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../../constants/theme';

export default function AdminDashboard() {
  const { user, allUsers, loadAllUsers } = useAuth();
  const { tasks, submissions, loadSubmissions } = useTasks();
  const { withdrawalRequests, loadWithdrawalRequests } = useWallet();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    loadAllUsers();
    loadSubmissions();
    loadWithdrawalRequests(true);
  }, []);

  const pendingSubmissions = submissions.filter(s => s.status === 'pending').length;
  const pendingWithdrawals = withdrawalRequests.filter(w => w.status === 'pending').length;
  const totalUsers = allUsers.filter(u => u.role === 'user').length;
  const activeTasks = tasks.filter(t => t.status === 'active').length;
  const totalPendingPayout = withdrawalRequests.filter(w => w.status === 'pending').reduce((s, w) => s + w.amount, 0);

  const cards = [
    { label: 'Total Users', value: String(totalUsers), icon: 'people', color: Colors.secondary },
    { label: 'Active Tasks', value: String(activeTasks), icon: 'work', color: Colors.primary },
    { label: 'Pending Reviews', value: String(pendingSubmissions), icon: 'hourglass-empty', color: Colors.warning },
    { label: 'Pending Payouts', value: `$${totalPendingPayout.toFixed(2)}`, icon: 'payments', color: Colors.error },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.adminTag}>ADMIN PANEL</Text>
              <Text style={styles.greeting}>Welcome, {user?.name?.split(' ')[0]}</Text>
            </View>
            <Pressable onPress={() => router.replace('/(tabs)')} style={styles.exitBtn}>
              <MaterialIcons name="exit-to-app" size={20} color="#a78bfa" />
              <Text style={styles.exitText}>User View</Text>
            </Pressable>
          </View>
        </View>

        {/* Stat Cards */}
        <View style={styles.statsGrid}>
          {cards.map(c => (
            <View key={c.label} style={[styles.statCard, { borderLeftColor: c.color, borderLeftWidth: 4 }]}>
              <MaterialIcons name={c.icon as any} size={24} color={c.color} />
              <Text style={styles.statValue}>{c.value}</Text>
              <Text style={styles.statLabel}>{c.label}</Text>
            </View>
          ))}
        </View>

        {/* Alert Banners */}
        {pendingSubmissions > 0 ? (
          <Pressable style={styles.alertBanner} onPress={() => router.push('/admin/submissions')}>
            <MaterialIcons name="assignment-turned-in" size={20} color={Colors.warning} />
            <Text style={styles.alertText}>{pendingSubmissions} submissions awaiting review</Text>
            <MaterialIcons name="chevron-right" size={20} color={Colors.warning} />
          </Pressable>
        ) : null}
        {pendingWithdrawals > 0 ? (
          <Pressable style={[styles.alertBanner, styles.alertBannerBlue]} onPress={() => router.push('/admin/withdrawals')}>
            <MaterialIcons name="payments" size={20} color={Colors.secondary} />
            <Text style={[styles.alertText, { color: Colors.secondaryDark }]}>{pendingWithdrawals} withdrawal requests pending</Text>
            <MaterialIcons name="chevron-right" size={20} color={Colors.secondary} />
          </Pressable>
        ) : null}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {[
              { label: 'Review Submissions', icon: 'assignment-turned-in', route: '/admin/submissions', color: Colors.warning },
              { label: 'Process Withdrawals', icon: 'payments', route: '/admin/withdrawals', color: Colors.success },
              { label: 'Manage Tasks', icon: 'work', route: '/admin/tasks', color: Colors.primary },
              { label: 'View Users', icon: 'people', route: null, color: Colors.secondary },
            ].map(a => (
              <Pressable
                key={a.label}
                onPress={() => { if (a.route) router.push(a.route as any); }}
                style={({ pressed }) => [styles.actionCard, pressed && { opacity: 0.8 }]}
              >
                <View style={[styles.actionIcon, { backgroundColor: a.color + '18' }]}>
                  <MaterialIcons name={a.icon as any} size={24} color={a.color} />
                </View>
                <Text style={styles.actionLabel}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Recent Users */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Registered Users ({totalUsers})</Text>
          <View style={styles.usersList}>
            {allUsers.filter(u => u.role === 'user').slice(0, 8).map(u => (
              <View key={u.id} style={styles.userRow}>
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>{u.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.userName}>{u.name}</Text>
                  <Text style={styles.userEmail}>{u.email}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.userBalance}>${u.balance.toFixed(2)}</Text>
                  <Text style={styles.userTasks}>{u.completedTasks} tasks</Text>
                </View>
              </View>
            ))}
            {allUsers.filter(u => u.role === 'user').length === 0 ? (
              <View style={styles.emptyUsers}>
                <Text style={styles.emptyUsersText}>No users registered yet</Text>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0e17' },
  header: { backgroundColor: '#1e1b4b', padding: Spacing.lg, paddingBottom: Spacing.xl },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  adminTag: { fontSize: FontSize.xs, color: '#a78bfa', fontWeight: FontWeight.bold, letterSpacing: 1.5 },
  greeting: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: '#fff', marginTop: 4 },
  exitBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(167,139,250,0.15)', borderRadius: BorderRadius.md, paddingVertical: 8, paddingHorizontal: Spacing.md },
  exitText: { color: '#a78bfa', fontWeight: FontWeight.semibold, fontSize: FontSize.sm },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.lg, gap: Spacing.md },
  statCard: { width: '47%', backgroundColor: '#1e1b4b', borderRadius: BorderRadius.lg, padding: Spacing.md, gap: 6 },
  statValue: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: '#fff' },
  statLabel: { fontSize: FontSize.xs, color: '#94A3B8' },
  alertBanner: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: '#451a03', marginHorizontal: Spacing.lg, marginBottom: Spacing.sm, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.warning + '40' },
  alertBannerBlue: { backgroundColor: '#1e3a5f', borderColor: Colors.secondary + '40' },
  alertText: { flex: 1, fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.warning },
  section: { paddingHorizontal: Spacing.lg, marginTop: Spacing.lg },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: '#e2e8f0', marginBottom: Spacing.md },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  actionCard: { width: '47%', backgroundColor: '#1e1b4b', borderRadius: BorderRadius.lg, padding: Spacing.md, alignItems: 'center', gap: Spacing.sm },
  actionIcon: { width: 48, height: 48, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: '#e2e8f0', textAlign: 'center' },
  usersList: { backgroundColor: '#1e1b4b', borderRadius: BorderRadius.lg, overflow: 'hidden' },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: '#312e81' },
  userAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary + '30', alignItems: 'center', justifyContent: 'center' },
  userAvatarText: { color: Colors.primary, fontWeight: FontWeight.bold, fontSize: FontSize.md },
  userName: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: '#e2e8f0' },
  userEmail: { fontSize: FontSize.xs, color: '#6B7280' },
  userBalance: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary },
  userTasks: { fontSize: FontSize.xs, color: '#6B7280' },
  emptyUsers: { padding: Spacing.xl, alignItems: 'center' },
  emptyUsersText: { color: '#6B7280', fontSize: FontSize.md },
});
