// Powered by OnSpace.AI
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, FontSize } from '../../constants/theme';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'bronze' | 'silver' | 'gold' | 'platinum';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
}

const variantMap: Record<BadgeVariant, { bg: string; text: string }> = {
  success: { bg: Colors.primaryLight, text: Colors.primaryDark },
  warning: { bg: '#FEF3C7', text: '#92400E' },
  error: { bg: '#FEE2E2', text: '#B91C1C' },
  info: { bg: Colors.secondaryLight, text: Colors.secondaryDark },
  bronze: { bg: '#F3E8D0', text: Colors.bronze },
  silver: { bg: '#F1F5F9', text: '#6B7280' },
  gold: { bg: '#FEF3C7', text: Colors.gold },
  platinum: { bg: '#EDE9FE', text: Colors.platinum },
};

export function Badge({ label, variant = 'info', size = 'md' }: BadgeProps) {
  const vs = variantMap[variant];
  return (
    <View style={[styles.badge, { backgroundColor: vs.bg }, size === 'sm' && styles.sm]}>
      <Text style={[styles.label, { color: vs.text }, size === 'sm' && styles.smText]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  sm: { paddingHorizontal: 7, paddingVertical: 2 },
  label: { fontSize: FontSize.xs, fontWeight: '600', letterSpacing: 0.3 },
  smText: { fontSize: 10 },
});
