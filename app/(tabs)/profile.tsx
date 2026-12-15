// Powered by OnSpace.AI
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAlert } from '@/template';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { LevelBadge } from '../../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadow } from '../../constants/theme';
import { LEVEL_CONFIG } from '../../constants/config';

interface MenuItemProps {
  icon: string; label: string; onPress: () => void;
  badge?: number; color?: string; subtitle?: string;
}

function MenuItem({ icon, label, onPress, badge, color = Colors.textSecondary, subtitle }: MenuItemProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.menuItem, pressed && { opacity: 0.75 }]}>
      <View style={[styles.menuIcon, { backgroundColor: color + '18' }]}>
        <MaterialIcons name={icon as any} size={20} color={color} />
      </View>
      <View style={styles.menuLabel}>
        <Text style={styles.menuText}>{label}</Text>
        {subtitle ? <Text style={styles.menuSubtitle}>{subtitle}</Text> : null}
      </View>
      {badge ? (
        <View style={styles.menuBadge}><Text style={styles.menuBadgeText}>{badge}</Text></View>
      ) : null}
      <MaterialIcons name="chevron-right" size={20} color={Colors.textMuted} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { unreadCount, loadNotifications } = useNotifications();
  const { showAlert } = useAlert();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (user) loadNotifications(user.id);
  }, [user?.id]);

  if (!user) return null;
  const levelConfig = LEVEL_CONFIG[user.level];

  const handleLogout = () => {
    showAlert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => { await logout(); router.replace('/login'); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
          <LevelBadge level={user.level} size="lg" />
          <View style={styles.headerStats}>
            <View style={styles.hStat}>
              <Text style={styles.hStatVal}>{user.completedTasks}</Text>
              <Text style={styles.hStatLabel}>Tasks</Text>
            </View>
            <View style={styles.hStatDivider} />
            <View style={styles.hStat}>
              <Text style={styles.hStatVal}>${user.totalEarned.toFixed(2)}</Text>
              <Text style={styles.hStatLabel}>Earned</Text>
            </View>
            <View style={styles.hStatDivider} />
            <View style={styles.hStat}>
              <Text style={styles.hStatVal}>{user.referralCount}</Text>
              <Text style={styles.hStatLabel}>Referrals</Text>
            </View>
          </View>
        </View>

        {/* Referral Card */}
        <View style={styles.section}>
          <Pressable style={styles.referralCard} onPress={() => router.push('/referral')}>
            <View style={styles.referralLeft}>
              <MaterialIcons name="card-giftcard" size={24} color={Colors.primary} />
              <View>
                <Text style={styles.referralTitle}>Your Referral Code</Text>
                <Text style={styles.referralCode}>{user.referralCode}</Text>
              </View>
            </View>
            <View style={styles.referralRight}>
              <Text style={styles.referralBonus}>+$0.50 per referral</Text>
              <MaterialIcons name="chevron-right" size={20} color={Colors.primary} />
            </View>
          </Pressable>
        </View>

        {/* Streak */}
        <View style={styles.section}>
          <View style={styles.streakCard}>
            <MaterialIcons name="local-fire-department" size={20} color={Colors.accent} />
            <View style={{ flex: 1 }}>
              <Text style={styles.streakTitle}>{user.streak}-Day Login Streak</Text>
              <Text style={styles.streakSub}>Keep logging in daily for bigger bonuses</Text>
            </View>
            <Text style={styles.streakMult}>x{levelConfig.multiplier.toFixed(1)} multiplier</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuCard}>
            <MenuItem icon="notifications" label="Notifications" onPress={() => router.push('/notifications')} badge={unreadCount} color={Colors.secondary} />
            <View style={styles.divider} />
            <MenuItem icon="account-balance-wallet" label="Withdraw Funds" onPress={() => router.push('/withdraw')} color={Colors.primary} subtitle={`Balance: $${user.balance.toFixed(2)}`} />
            <View style={styles.divider} />
            <MenuItem icon="people" label="Referral Program" onPress={() => router.push('/referral')} color={Colors.success} subtitle={`${user.referralCount} friends referred`} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Platform</Text>
          <View style={styles.menuCard}>
            {user.role === 'admin' ? (
              <>
                <MenuItem icon="admin-panel-settings" label="Admin Dashboard" onPress={() => router.push('/admin')} color={Colors.platinum} />
                <View style={styles.divider} />
              </>
            ) : null}
            <MenuItem icon="info" label="How It Works" onPress={() => showAlert('How TaskEarn Works', 'Complete tasks posted by advertisers, submit proof, and get paid after admin review. Withdraw anytime once you reach $5.')} color={Colors.textSecondary} />
            <View style={styles.divider} />
            <MenuItem icon="security" label="Anti-Fraud Policy" onPress={() => showAlert('Anti-Fraud Policy', 'All submissions are reviewed by our team. Duplicate or fake submissions will be rejected and may result in account suspension.')} color={Colors.textSecondary} />
          </View>
        </View>

        <View style={styles.section}>
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <MaterialIcons name="logout" size={20} color={Colors.error} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </Pressable>
        </View>
        <Text style={styles.version}>TaskEarn v2.0 — Powered by OnSpace Cloud</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.primary, alignItems: 'center', paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl, gap: Spacing.sm },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)' },
  avatarText: { fontSize: 34, fontWeight: FontWeight.bold, color: '#fff' },
  userName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: '#fff' },
  userEmail: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)' },
  headerStats: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: BorderRadius.lg, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl, gap: Spacing.xl, marginTop: Spacing.sm },
  hStat: { alignItems: 'center', gap: 2 },
  hStatVal: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: '#fff' },
  hStatLabel: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)' },
  hStatDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  section: { paddingHorizontal: Spacing.lg, marginTop: Spacing.lg },
  sectionTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textMuted, marginBottom: Spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  referralCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', ...Shadow.sm, borderWidth: 1, borderColor: Colors.primaryLight, marginTop: -Spacing.xl },
  referralLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  referralTitle: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  referralCode: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary, letterSpacing: 1 },
  referralRight: { alignItems: 'flex-end', gap: 2 },
  referralBonus: { fontSize: FontSize.xs, color: Colors.success, fontWeight: FontWeight.semibold },
  streakCard: { backgroundColor: '#FFF7ED', borderRadius: BorderRadius.lg, padding: Spacing.md, flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderWidth: 1, borderColor: '#FED7AA' },
  streakTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: '#92400E' },
  streakSub: { fontSize: FontSize.xs, color: '#B45309' },
  streakMult: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.accent },
  menuCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadow.sm },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md },
  menuIcon: { width: 36, height: 36, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1 },
  menuText: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  menuSubtitle: { fontSize: FontSize.xs, color: Colors.textMuted },
  menuBadge: { backgroundColor: Colors.error, borderRadius: 12, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  menuBadgeText: { color: '#fff', fontSize: 11, fontWeight: FontWeight.bold },
  divider: { height: 1, backgroundColor: Colors.borderLight, marginLeft: 52 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, paddingVertical: Spacing.md, borderWidth: 1.5, borderColor: Colors.error + '40' },
  logoutText: { color: Colors.error, fontWeight: FontWeight.semibold, fontSize: FontSize.md },
  version: { textAlign: 'center', fontSize: FontSize.xs, color: Colors.textMuted, marginTop: Spacing.xl },
});
