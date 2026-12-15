// Powered by OnSpace.AI
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAlert } from '@/template';
import { useAuth } from '../../hooks/useAuth';
import { useTasks } from '../../hooks/useTasks';
import { useWallet } from '../../hooks/useWallet';
import { useNotifications } from '../../hooks/useNotifications';
import { Badge, Button, Input, LevelBadge } from '../../components';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadow } from '../../constants/theme';
import { LEVEL_CONFIG } from '../../constants/config';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, updateUser } = useAuth();
  const { tasks, submitTask, hasUserSubmitted } = useTasks();
  const { addTransaction } = useWallet();
  const { addNotification } = useNotifications();
  const { showAlert } = useAlert();
  const router = useRouter();

  const [proof, setProof] = useState('');
  const [proofError, setProofError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const task = tasks.find(t => t.id === id);
  if (!task || !user) return null;

  const alreadySubmitted = hasUserSubmitted(task.id, user.id);
  const levelConfig = LEVEL_CONFIG[user.level];
  const adjustedReward = task.reward * levelConfig.multiplier;
  const progress = task.maxSubmissions > 0 ? task.currentSubmissions / task.maxSubmissions : 0;
  const spotsLeft = task.maxSubmissions - task.currentSubmissions;

  const proofLabel = { image: 'Image URL or Screenshot Description', link: 'Proof Link URL', text: 'Proof Text / Code' }[task.proofType];
  const proofPlaceholder = { image: 'Paste image URL or describe your screenshot...', link: 'https://your-proof-link.com', text: 'Enter your completion code or text proof...' }[task.proofType];

  const handleSubmit = async () => {
    if (!proof.trim()) { setProofError('Please provide proof of task completion'); return; }
    if (task.proofType === 'link' && !proof.startsWith('http')) { setProofError('Please enter a valid URL starting with http'); return; }
    setSubmitting(true);

    const result = await submitTask({
      taskId: task.id, userId: user.id, userName: user.name,
      proofType: task.proofType, proofContent: proof.trim(), reward: adjustedReward,
    });
    if (!result.success) {
      setSubmitting(false);
      showAlert('Submission Failed', result.error || 'Could not submit task');
      return;
    }

    const newCompleted = user.completedTasks + 1;
    const newLevel = newCompleted >= 80 ? 'platinum' : newCompleted >= 30 ? 'gold' : newCompleted >= 10 ? 'silver' : 'bronze';
    await updateUser({
      pendingBalance: user.pendingBalance + adjustedReward,
      completedTasks: newCompleted,
      level: newLevel,
    });
    await addTransaction({
      userId: user.id, type: 'earning', amount: adjustedReward,
      description: `Task submitted: ${task.title}`, status: 'pending', taskId: task.id,
    });
    await addNotification({
      userId: user.id, title: 'Task Submitted!',
      message: `Your submission for "${task.title}" is under review. Reward: $${adjustedReward.toFixed(2)}`,
      type: 'info',
    });
    setSubmitting(false);
    showAlert('Submitted Successfully!', `Your proof is under review. You will earn $${adjustedReward.toFixed(2)} once approved!`, [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  const categoryColors: Record<string, string> = {
    social: '#3B82F6', install: '#10B981', survey: '#8B5CF6',
    content: '#F59E0B', review: '#EF4444', video: '#EC4899',
  };
  const color = categoryColors[task.category] || Colors.primary;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: color + '18' }]}>
          <View style={[styles.heroIcon, { backgroundColor: color }]}>
            <MaterialIcons name="work" size={32} color="#fff" />
          </View>
          <View style={styles.heroMeta}>
            <Badge label={task.category} variant="info" />
            <Badge label={task.proofType + ' proof'} variant={alreadySubmitted ? 'success' : 'info'} />
          </View>
          <Text style={styles.heroTitle}>{task.title}</Text>
          <View style={styles.rewardRow}>
            <Text style={styles.rewardBase}>Base: ${task.reward.toFixed(2)}</Text>
            {levelConfig.multiplier > 1 ? (
              <>
                <MaterialIcons name="arrow-forward" size={14} color={Colors.textMuted} />
                <Text style={styles.rewardAdjusted}>Your reward: ${adjustedReward.toFixed(2)}</Text>
                <LevelBadge level={user.level} size="sm" />
              </>
            ) : (
              <Text style={styles.rewardAdjusted}>${adjustedReward.toFixed(2)}</Text>
            )}
          </View>
        </View>

        <View style={styles.body}>
          {/* Progress */}
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Task Progress</Text>
              <Text style={styles.progressCount}>{task.currentSubmissions}/{task.maxSubmissions} submitted</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${Math.min(progress * 100, 100)}%`, backgroundColor: color }]} />
            </View>
            <Text style={styles.spotsLeft}>{spotsLeft > 0 ? `${spotsLeft} spots remaining` : 'Task full'}</Text>
          </View>

          {/* Description */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Task Description</Text>
            <Text style={styles.description}>{task.description}</Text>
          </View>

          {/* Requirements */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Requirements</Text>
            {[
              `Proof type: ${task.proofType}`,
              'Submit original, honest work only',
              'One submission per user',
              'Payment after admin review (1–3 days)',
            ].map(req => (
              <View key={req} style={styles.reqRow}>
                <MaterialIcons name="check-circle" size={16} color={Colors.success} />
                <Text style={styles.reqText}>{req}</Text>
              </View>
            ))}
          </View>

          {/* Tags */}
          {task.tags.length > 0 ? (
            <View style={styles.tagsRow}>
              {task.tags.map(tag => (
                <View key={tag} style={styles.tag}><Text style={styles.tagText}>#{tag}</Text></View>
              ))}
            </View>
          ) : null}

          {/* Submit Section */}
          {alreadySubmitted ? (
            <View style={styles.submittedBanner}>
              <MaterialIcons name="task-alt" size={24} color={Colors.success} />
              <Text style={styles.submittedText}>You have already submitted this task. Awaiting review.</Text>
            </View>
          ) : spotsLeft === 0 ? (
            <View style={styles.fullBanner}>
              <MaterialIcons name="block" size={24} color={Colors.error} />
              <Text style={styles.fullText}>This task has reached its submission limit.</Text>
            </View>
          ) : !showForm ? (
            <Button label="Submit This Task" onPress={() => setShowForm(true)} fullWidth size="lg" />
          ) : (
            <View style={styles.submitForm}>
              <Text style={styles.submitFormTitle}>Submit Proof</Text>
              <Input
                label={proofLabel}
                placeholder={proofPlaceholder}
                value={proof}
                onChangeText={t => { setProof(t); setProofError(''); }}
                multiline={task.proofType === 'text'}
                numberOfLines={4}
                error={proofError}
              />
              <View style={styles.submitActions}>
                <Button label="Cancel" onPress={() => setShowForm(false)} variant="outline" style={{ flex: 1 }} />
                <Button label="Submit" onPress={handleSubmit} loading={submitting} style={{ flex: 2 }} />
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  hero: { padding: Spacing.xl, gap: Spacing.md },
  heroIcon: { width: 64, height: 64, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center' },
  heroMeta: { flexDirection: 'row', gap: Spacing.sm },
  heroTitle: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.textPrimary, lineHeight: 30 },
  rewardRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
  rewardBase: { fontSize: FontSize.md, color: Colors.textMuted, textDecorationLine: 'line-through' },
  rewardAdjusted: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.primary },
  body: { padding: Spacing.lg, gap: Spacing.lg },
  card: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, gap: Spacing.md, ...Shadow.sm },
  cardTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  description: { fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 24 },
  progressCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, gap: Spacing.sm, ...Shadow.sm },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  progressCount: { fontSize: FontSize.sm, color: Colors.textMuted },
  progressTrack: { height: 8, backgroundColor: Colors.borderLight, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  spotsLeft: { fontSize: FontSize.xs, color: Colors.textMuted },
  reqRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  reqText: { fontSize: FontSize.md, color: Colors.textSecondary },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  tag: { backgroundColor: Colors.secondaryLight, borderRadius: BorderRadius.full, paddingHorizontal: 12, paddingVertical: 4 },
  tagText: { fontSize: FontSize.xs, color: Colors.secondaryDark, fontWeight: FontWeight.medium },
  submittedBanner: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.primaryLight, borderRadius: BorderRadius.lg, padding: Spacing.md, borderWidth: 1, borderColor: Colors.primary + '40' },
  submittedText: { flex: 1, fontSize: FontSize.md, color: Colors.primaryDark, fontWeight: FontWeight.medium },
  fullBanner: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: '#FEE2E2', borderRadius: BorderRadius.lg, padding: Spacing.md },
  fullText: { flex: 1, fontSize: FontSize.md, color: Colors.error, fontWeight: FontWeight.medium },
  submitForm: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, gap: Spacing.md, ...Shadow.sm },
  submitFormTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  submitActions: { flexDirection: 'row', gap: Spacing.md },
});
