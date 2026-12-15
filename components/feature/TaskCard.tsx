// Powered by OnSpace.AI
import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Task } from '../../services/types';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius, Shadow } from '../../constants/theme';
import { Badge } from '../ui/Badge';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  submitted?: boolean;
}

const categoryColors: Record<string, string> = {
  social: '#3B82F6',
  install: '#10B981',
  survey: '#8B5CF6',
  content: '#F59E0B',
  review: '#EF4444',
  video: '#EC4899',
};

const categoryIcons: Record<string, string> = {
  social: 'share',
  install: 'install-mobile',
  survey: 'assignment',
  content: 'create',
  review: 'star',
  video: 'play-circle-filled',
};

export function TaskCard({ task, onPress, submitted }: TaskCardProps) {
  const color = categoryColors[task.category] || Colors.primary;
  const icon = categoryIcons[task.category] || 'task';
  const progress = task.maxSubmissions > 0 ? task.currentSubmissions / task.maxSubmissions : 0;
  const spotsLeft = task.maxSubmissions - task.currentSubmissions;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] }]}
    >
      <View style={[styles.iconBg, { backgroundColor: color + '18' }]}>
        <MaterialIcons name={icon as any} size={24} color={color} />
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>{task.title}</Text>
          {submitted ? <Badge label="Submitted" variant="success" size="sm" /> : null}
        </View>
        <Text style={styles.desc} numberOfLines={2}>{task.description}</Text>
        <View style={styles.metaRow}>
          <View style={styles.proofTag}>
            <MaterialIcons
              name={task.proofType === 'image' ? 'photo-camera' : task.proofType === 'link' ? 'link' : 'text-fields'}
              size={12}
              color={Colors.textMuted}
            />
            <Text style={styles.metaText}>{task.proofType}</Text>
          </View>
          <Text style={styles.spotsText}>{spotsLeft} spots left</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min(progress * 100, 100)}%`, backgroundColor: color }]} />
        </View>
      </View>
      <View style={styles.rewardBadge}>
        <Text style={styles.rewardText}>${task.reward.toFixed(2)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    gap: Spacing.md,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  content: { flex: 1, gap: 4 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textPrimary,
    flex: 1,
  },
  desc: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 18 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: 2 },
  proofTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.surfaceAlt,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  metaText: { fontSize: FontSize.xs, color: Colors.textMuted },
  spotsText: { fontSize: FontSize.xs, color: Colors.textMuted },
  progressBar: {
    height: 3,
    backgroundColor: Colors.borderLight,
    borderRadius: 2,
    marginTop: 4,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 2 },
  rewardBadge: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    flexShrink: 0,
  },
  rewardText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
});
