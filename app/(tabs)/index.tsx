// Powered by OnSpace.AI
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlert } from '@/template';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useNotifications } from '../../hooks/useNotifications';
import { useWallet } from '../../hooks/useWallet';
import { TaskCard, StatsCard, LevelBadge } from '../../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadow } from '../../constants/theme';
import { LEVEL_CONFIG } from '../../constants/config';

export default function HomeScreen() {
  const { user, claimDailyBonus } = useAuth();
  const { tasks, hasUserSubmitted } = useTasks();
  const { unreadCount, loadNotifications } = useNotifications();
  const { loadUserTransactions } = useWallet();
  const { showAlert } = useAlert();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [bonusClaimed, setBonusClaimed] = useState(false);

  useEffect(() => {
    if (user) {
      loadNotifications(user.id);
      loadUserTransactions(user.id);
    }
  }, [user?.id]);

  if (!user) return null;

  const levelConfig = LEVEL_CONFIG[user.level];
  const activeTasks = tasks.filter(t => t.status === 'active').slice(0, 4);
  const nextLevel = user.level === 'bronze' ? 'silver' : user.level === 'silver' ? 'gold' : user.level === 'gold' ? 'platinum' : null;
  const nextLevelConfig = nextLevel ? LEVEL_CONFIG[nextLevel] : null;
  const progressToNext = nextLevelConfig
    ? Math.min((user.completedTasks - levelConfig.min) / (nextLevelConfig.min - levelConfig.min), 1)
    : 1;

  const handleDailyBonus = async () => {
    if (bonusClaimed) {
      showAlert('Already Claimed', 'Come back tomorrow for your next bonus!');
      return;
    }
    const result = await claimDailyBonus();
    if (result.claimed) {
      setBonusClaimed(true);
      showAlert('Daily Bonus!', `You earned $${result.amount.toFixed(2)}! Streak: ${result.streak} days`);
    } else {
      showAlert('Already Claimed', 'Come back tomorrow for your next bonus!');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Hello, {user.name.split(' ')[0]} 👋</Text>
            <LevelBadge level={user.level} size="sm" />
          </View>
          <Pressable onPress={() => router.push('/notifications')} style={styles.notifBtn}>
            <MaterialIcons name="notifications" size={24} color="#fff" />
            {unreadCount > 0 ? (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{unreadCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceSection}>
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <Text style={styles.balanceAmount}>${user.balance.toFixed(2)}</Text>
            <Text style={styles.pendingText}>Pending: ${user.pendingBalance.toFixed(2)}</Text>
            <View style={styles.balanceActions}>
              <Pressable style={styles.balanceBtn} onPress={() => router.push('/withdraw')}>
                <MaterialIcons name="arrow-upward" size={16} color="#fff" />
                <Text style={styles.balanceBtnText}>Withdraw</Text>
              </Pressable>
              <Pressable style={[styles.balanceBtn, styles.balanceBtnOutline]} onPress={handleDailyBonus}>
                <MaterialIcons name="star" size={16} color={Colors.accent} />
                <Text style={[styles.balanceBtnText, { color: Colors.accent }]}>Daily Bonus</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.section}>
          <View style={styles.statsRow}>
            <StatsCard label="Tasks Done" value={`${user.completedTasks}`} icon="task-alt" color={Colors.primary} />
            <StatsCard label="Total Earned" value={`$${user.totalEarned.toFixed(0)}`} icon="payments" color={Colors.secondary} />
            <StatsCard label="Streak" value={`${user.streak}d`} icon="local-fire-department" color={Colors.accent} />
          </View>
        </View>

        {/* Level Progress */}
        <View style={styles.section}>
          <View style={styles.levelCard}>
            <View style={styles.levelHeader}>
              <Text style={styles.levelTitle}>Level Progress</Text>
              <LevelBadge level={user.level} />
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressToNext * 100}%`, backgroundColor: levelConfig.color }]} />
            </View>
            <Text style={styles.levelSubtext}>
              {nextLevel
                ? `${user.completedTasks} / ${LEVEL_CONFIG[nextLevel].min} tasks to ${nextLevel.charAt(0).toUpperCase() + nextLevel.slice(1)}`
                : 'Max level reached! You are Platinum.'}
            </Text>
          </View>
        </View>

        {/* Streak Banner */}
        {user.streak >= 3 ? (
          <View style={styles.section}>
            <Pressable style={styles.streakBanner} onPress={handleDailyBonus}>
              <MaterialIcons name="local-fire-department" size={28} color={Colors.accent} />
              <View style={styles.streakText}>
                <Text style={styles.streakTitle}>{user.streak}-Day Streak!</Text>
                <Text style={styles.streakSub}>
                  {user.streak >= 30 ? 'Claim your $5 monthly bonus!' : user.streak >= 7 ? 'Claim your $1 weekly bonus!' : 'Keep going for bigger rewards!'}
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={Colors.accent} />
            </Pressable>
          </View>
        ) : null}

        {/* Featured Tasks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Tasks</Text>
            <Pressable onPress={() => router.push('/(tabs)/tasks')}>
              <Text style={styles.seeAll}>See All</Text>
            </Pressable>
          </View>
          <View style={styles.taskList}>
            {activeTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                submitted={hasUserSubmitted(task.id, user.id)}
                onPress={() => router.push(`/task/${task.id}`)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, backgroundColor: Colors.primary,
  },
  headerLeft: { gap: 6 },
  greeting: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: '#fff' },
  notifBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  notifBadge: {
    position: 'absolute', top: 6, right: 6, backgroundColor: Colors.error,
    borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center',
  },
  notifBadgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  balanceSection: { paddingHorizontal: Spacing.lg, marginTop: -Spacing.xl, marginBottom: 4 },
  balanceCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, padding: Spacing.xl, ...Shadow.md },
  balanceLabel: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.medium },
  balanceAmount: { fontSize: 42, fontWeight: FontWeight.extrabold, color: Colors.textPrimary, lineHeight: 50 },
  pendingText: { fontSize: FontSize.sm, color: Colors.warning, fontWeight: FontWeight.medium },
  balanceActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  balanceBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md, paddingVertical: 10, paddingHorizontal: Spacing.md,
    flex: 1, justifyContent: 'center',
  },
  balanceBtnOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.accent },
  balanceBtnText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: '#fff' },
  section: { paddingHorizontal: Spacing.lg, marginTop: Spacing.lg },
  statsRow: { flexDirection: 'row', gap: Spacing.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  seeAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
  taskList: { gap: Spacing.md },
  levelCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, ...Shadow.sm, gap: Spacing.sm },
  levelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  levelTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  progressTrack: { height: 10, backgroundColor: Colors.borderLight, borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  levelSubtext: { fontSize: FontSize.sm, color: Colors.textSecondary },
  streakBanner: {
    backgroundColor: '#FFF7ED', borderRadius: BorderRadius.lg, padding: Spacing.md,
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderWidth: 1, borderColor: '#FED7AA',
  },
  streakText: { flex: 1 },
  streakTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: '#92400E' },
  streakSub: { fontSize: FontSize.sm, color: '#B45309' },
});
