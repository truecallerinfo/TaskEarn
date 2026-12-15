// Powered by OnSpace.AI
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Share } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAlert } from '@/template';
import { useAuth } from '../hooks/useAuth';
import { LevelBadge } from '../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadow } from '../constants/theme';
import { MOCK_LEADERBOARD } from '../services/mockData';
import { UserLevel } from '../services/types';

export default function ReferralScreen() {
  const { user } = useAuth();
  const { showAlert } = useAlert();

  if (!user) return null;

  const referralLink = `https://taskearn.app/join?ref=${user.referralCode}`;
  const top5Referrers = [
    { name: 'Priya Sharma', referrals: 42, earned: 21.00 },
    { name: 'James Wilson', referrals: 35, earned: 17.50 },
    { name: 'Fatima Hassan', referrals: 28, earned: 14.00 },
    { name: 'Carlos Rivera', referrals: 22, earned: 11.00 },
    { name: 'Alex Rahman', referrals: user.referralCount, earned: user.referralCount * 0.5 },
  ].sort((a, b) => b.referrals - a.referrals);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join TaskEarn and start earning money by completing simple tasks! Use my referral code ${user.referralCode} and we both earn $0.50 bonus!\n\n${referralLink}`,
        title: 'Join TaskEarn',
      });
    } catch {
      showAlert('Share', `Copy your referral code: ${user.referralCode}`);
    }
  };

  const handleCopy = () => {
    showAlert('Copied!', `Referral code ${user.referralCode} copied. Share it with friends!`);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

      {/* Hero */}
      <View style={styles.hero}>
        <MaterialIcons name="card-giftcard" size={48} color="#fff" />
        <Text style={styles.heroTitle}>Invite Friends, Earn More!</Text>
        <Text style={styles.heroText}>You and your friend each earn $0.50 when they join using your referral code.</Text>
      </View>

      {/* Referral Code */}
      <View style={styles.codeCard}>
        <Text style={styles.codeLabel}>Your Referral Code</Text>
        <Pressable style={styles.codeBox} onPress={handleCopy}>
          <Text style={styles.codeText}>{user.referralCode}</Text>
          <MaterialIcons name="content-copy" size={20} color={Colors.primary} />
        </Pressable>
        <Pressable style={styles.shareBtn} onPress={handleShare}>
          <MaterialIcons name="share" size={20} color="#fff" />
          <Text style={styles.shareBtnText}>Share Referral Link</Text>
        </Pressable>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <MaterialIcons name="people" size={24} color={Colors.secondary} />
          <Text style={styles.statVal}>{user.referralCount}</Text>
          <Text style={styles.statLabel}>Friends Joined</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialIcons name="attach-money" size={24} color={Colors.success} />
          <Text style={styles.statVal}>${(user.referralCount * 0.5).toFixed(2)}</Text>
          <Text style={styles.statLabel}>Referral Earnings</Text>
        </View>
      </View>

      {/* How it works */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How It Works</Text>
        <View style={styles.stepsCard}>
          {[
            { step: '1', text: 'Share your unique referral code or link', icon: 'share' },
            { step: '2', text: 'Friend signs up using your code', icon: 'person-add' },
            { step: '3', text: 'You both instantly earn $0.50 bonus!', icon: 'star' },
          ].map(s => (
            <View key={s.step} style={styles.stepRow}>
              <View style={styles.stepCircle}>
                <Text style={styles.stepNum}>{s.step}</Text>
              </View>
              <MaterialIcons name={s.icon as any} size={20} color={Colors.primary} />
              <Text style={styles.stepText}>{s.text}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Leaderboard */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Top Referrers</Text>
        <View style={styles.leaderCard}>
          {top5Referrers.map((r, i) => (
            <View key={r.name} style={[styles.lbRow, i < top5Referrers.length - 1 && styles.lbRowBorder]}>
              <Text style={styles.lbRank}>#{i + 1}</Text>
              <View style={styles.lbAvatar}>
                <Text style={styles.lbAvatarText}>{r.name.charAt(0)}</Text>
              </View>
              <Text style={styles.lbName}>{r.name}</Text>
              <View style={styles.lbRight}>
                <Text style={styles.lbReferrals}>{r.referrals} refs</Text>
                <Text style={styles.lbEarned}>${r.earned.toFixed(2)}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 40 },
  hero: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    padding: Spacing.xxl,
    gap: Spacing.md,
  },
  heroTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: '#fff', textAlign: 'center' },
  heroText: { fontSize: FontSize.md, color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 22 },
  codeCard: {
    backgroundColor: Colors.surface,
    margin: Spacing.lg,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    gap: Spacing.md,
    ...Shadow.md,
    alignItems: 'center',
    marginTop: -Spacing.xl,
  },
  codeLabel: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: FontWeight.medium },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderWidth: 2,
    borderColor: Colors.primary + '40',
    borderStyle: 'dashed',
  },
  codeText: { fontSize: 28, fontWeight: FontWeight.extrabold, color: Colors.primary, letterSpacing: 4 },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: 13,
    paddingHorizontal: Spacing.xl,
  },
  shareBtnText: { color: '#fff', fontWeight: FontWeight.semibold, fontSize: FontSize.md },
  statsRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.md },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
    ...Shadow.sm,
  },
  statVal: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center' },
  section: { paddingHorizontal: Spacing.lg, marginTop: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  stepsCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, gap: Spacing.md, ...Shadow.sm },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNum: { color: '#fff', fontWeight: FontWeight.bold, fontSize: FontSize.sm },
  stepText: { flex: 1, fontSize: FontSize.md, color: Colors.textSecondary },
  leaderCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadow.sm },
  lbRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md },
  lbRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  lbRank: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textMuted, width: 24 },
  lbAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  lbAvatarText: { fontWeight: FontWeight.bold, color: Colors.primary, fontSize: FontSize.md },
  lbName: { flex: 1, fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.textPrimary },
  lbRight: { alignItems: 'flex-end' },
  lbReferrals: { fontSize: FontSize.xs, color: Colors.textMuted },
  lbEarned: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.success },
});
