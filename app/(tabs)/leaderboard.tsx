// Powered by OnSpace.AI
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../hooks/useAuth';
import { LevelBadge } from '../../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../../constants/theme';
import { supabase } from '../../services/supabase';
import { mapDbUser, User, UserLevel } from '../../services/types';

const PERIODS = ['Daily', 'Weekly', 'Monthly'];
const rankColors = ['#F59E0B', '#9CA3AF', '#CD7F32'];
const rankIcons = ['emoji-events', 'workspace-premium', 'military-tech'];

export default function LeaderboardScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [period, setPeriod] = useState('Weekly');
  const [leaders, setLeaders] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('role', 'user')
      .order('total_earned', { ascending: false })
      .limit(20);
    if (data) setLeaders(data.map(mapDbUser));
    setLoading(false);
  };

  const top3 = leaders.slice(0, 3);
  const rest = leaders.slice(3);
  const myRank = user ? leaders.findIndex(d => d.id === user.id) + 1 : -1;

  if (loading) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <FlatList
        data={rest}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
              <Text style={styles.title}>Leaderboard</Text>
              <Text style={styles.subtitle}>Top earners on TaskEarn</Text>

              {/* Period Selector */}
              <View style={styles.periodRow}>
                {PERIODS.map(p => (
                  <Pressable key={p} onPress={() => setPeriod(p)} style={[styles.periodBtn, period === p && styles.periodBtnActive]}>
                    <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Top 3 Podium */}
              {top3.length >= 3 ? (
                <View style={styles.podium}>
                  {/* 2nd Place */}
                  <View style={[styles.podiumItem, styles.podiumSecond]}>
                    <View style={[styles.podiumAvatar, { borderColor: rankColors[1] }]}>
                      <Text style={styles.podiumAvatarText}>{top3[1]?.name.charAt(0)}</Text>
                    </View>
                    <MaterialIcons name={rankIcons[1] as any} size={20} color={rankColors[1]} />
                    <Text style={styles.podiumName} numberOfLines={1}>{top3[1]?.name.split(' ')[0]}</Text>
                    <Text style={styles.podiumAmount}>${top3[1]?.totalEarned.toFixed(0)}</Text>
                    <View style={[styles.podiumPillar, { height: 60, backgroundColor: rankColors[1] + '30' }]}>
                      <Text style={[styles.podiumRank, { color: rankColors[1] }]}>2</Text>
                    </View>
                  </View>

                  {/* 1st Place */}
                  <View style={[styles.podiumItem, styles.podiumFirst]}>
                    <MaterialIcons name="emoji-events" size={32} color={rankColors[0]} />
                    <View style={[styles.podiumAvatar, { borderColor: rankColors[0], width: 64, height: 64, borderRadius: 32 }]}>
                      <Text style={[styles.podiumAvatarText, { fontSize: 22 }]}>{top3[0]?.name.charAt(0)}</Text>
                    </View>
                    <Text style={[styles.podiumName, { fontWeight: FontWeight.bold }]} numberOfLines={1}>{top3[0]?.name.split(' ')[0]}</Text>
                    <Text style={[styles.podiumAmount, { fontSize: FontSize.lg, color: rankColors[0] }]}>${top3[0]?.totalEarned.toFixed(0)}</Text>
                    <View style={[styles.podiumPillar, { height: 80, backgroundColor: rankColors[0] + '30' }]}>
                      <Text style={[styles.podiumRank, { color: rankColors[0], fontSize: FontSize.xl }]}>1</Text>
                    </View>
                  </View>

                  {/* 3rd Place */}
                  <View style={[styles.podiumItem, styles.podiumThird]}>
                    <View style={[styles.podiumAvatar, { borderColor: rankColors[2] }]}>
                      <Text style={styles.podiumAvatarText}>{top3[2]?.name.charAt(0)}</Text>
                    </View>
                    <MaterialIcons name={rankIcons[2] as any} size={20} color={rankColors[2]} />
                    <Text style={styles.podiumName} numberOfLines={1}>{top3[2]?.name.split(' ')[0]}</Text>
                    <Text style={styles.podiumAmount}>${top3[2]?.totalEarned.toFixed(0)}</Text>
                    <View style={[styles.podiumPillar, { height: 40, backgroundColor: rankColors[2] + '30' }]}>
                      <Text style={[styles.podiumRank, { color: rankColors[2] }]}>3</Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.emptyPodium}>
                  <Text style={styles.emptyPodiumText}>Complete tasks to appear on the leaderboard!</Text>
                </View>
              )}
            </View>

            {/* My Rank */}
            {myRank > 0 ? (
              <View style={styles.myRankCard}>
                <MaterialIcons name="person" size={20} color={Colors.primary} />
                <Text style={styles.myRankText}>Your rank: #{myRank}</Text>
                <LevelBadge level={user!.level} size="sm" />
              </View>
            ) : null}

            {rest.length > 0 ? <Text style={styles.listHeader}>All Rankings</Text> : null}
          </>
        }
        renderItem={({ item, index }) => (
          <View style={styles.rankRow}>
            <Text style={styles.rankNum}>#{index + 4}</Text>
            <View style={[styles.rankAvatar, item.id === user?.id && { backgroundColor: Colors.primary + '30' }]}>
              <Text style={styles.rankAvatarText}>{item.name.charAt(0)}</Text>
            </View>
            <View style={styles.rankInfo}>
              <Text style={[styles.rankName, item.id === user?.id && { color: Colors.primary }]}>{item.name}</Text>
              <Text style={styles.rankTasks}>{item.completedTasks} tasks</Text>
            </View>
            <View style={styles.rankRight}>
              <Text style={styles.rankEarned}>${item.totalEarned.toFixed(2)}</Text>
              <LevelBadge level={item.level as UserLevel} size="sm" />
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: Colors.borderLight, marginHorizontal: Spacing.lg }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, gap: Spacing.md },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: '#fff' },
  subtitle: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)' },
  periodRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: BorderRadius.full, padding: 4 },
  periodBtn: { flex: 1, paddingVertical: 8, borderRadius: BorderRadius.full, alignItems: 'center' },
  periodBtnActive: { backgroundColor: '#fff' },
  periodText: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: 'rgba(255,255,255,0.8)' },
  periodTextActive: { color: Colors.primary },
  podium: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: Spacing.md, paddingTop: Spacing.lg },
  podiumItem: { flex: 1, alignItems: 'center', gap: 4 },
  podiumFirst: { marginBottom: -16 },
  podiumSecond: {},
  podiumThird: {},
  podiumAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.3)', borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  podiumAvatarText: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: '#fff' },
  podiumName: { fontSize: FontSize.xs, color: '#fff', fontWeight: FontWeight.medium },
  podiumAmount: { fontSize: FontSize.sm, color: '#fff', fontWeight: FontWeight.bold },
  podiumPillar: { width: '100%', borderRadius: 6, marginTop: 4, alignItems: 'center', justifyContent: 'center' },
  podiumRank: { fontSize: FontSize.lg, fontWeight: FontWeight.extrabold },
  emptyPodium: { alignItems: 'center', paddingVertical: Spacing.xl },
  emptyPodiumText: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.md, textAlign: 'center' },
  myRankCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.primaryLight, marginHorizontal: Spacing.lg, marginTop: Spacing.lg, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.primary + '40' },
  myRankText: { flex: 1, fontWeight: FontWeight.semibold, color: Colors.primaryDark, fontSize: FontSize.md },
  listHeader: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: Spacing.sm, fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  rankRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, gap: Spacing.md },
  rankNum: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textMuted, width: 28 },
  rankAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  rankAvatarText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary },
  rankInfo: { flex: 1 },
  rankName: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  rankTasks: { fontSize: FontSize.xs, color: Colors.textMuted },
  rankRight: { alignItems: 'flex-end', gap: 4 },
  rankEarned: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary },
});
