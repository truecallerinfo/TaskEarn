// Powered by OnSpace.AI
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { UserLevel } from '../../services/types';
import { LEVEL_CONFIG } from '../../constants/config';
import { FontSize, FontWeight, BorderRadius, Spacing } from '../../constants/theme';

interface LevelBadgeProps {
  level: UserLevel;
  size?: 'sm' | 'md' | 'lg';
}

const levelIcons: Record<UserLevel, string> = {
  bronze: 'military-tech',
  silver: 'workspace-premium',
  gold: 'emoji-events',
  platinum: 'diamond',
};

export function LevelBadge({ level, size = 'md' }: LevelBadgeProps) {
  const config = LEVEL_CONFIG[level];
  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 24 : 18;
  const fontSize = size === 'sm' ? FontSize.xs : size === 'lg' ? FontSize.md : FontSize.sm;

  return (
    <View style={[styles.badge, { backgroundColor: config.color + '20', borderColor: config.color + '40' }]}>
      <MaterialIcons name={levelIcons[level] as any} size={iconSize} color={config.color} />
      <Text style={[styles.label, { color: config.color, fontSize }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  label: { fontWeight: FontWeight.semibold },
});
