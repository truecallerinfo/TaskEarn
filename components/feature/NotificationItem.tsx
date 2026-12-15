// Powered by OnSpace.AI
import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Notification, NotificationType } from '../../services/types';
import { Colors, Spacing, FontSize, FontWeight, BorderRadius } from '../../constants/theme';

interface NotificationItemProps {
  notification: Notification;
  onPress: () => void;
}

const typeConfig: Record<NotificationType, { icon: string; color: string }> = {
  success: { icon: 'check-circle', color: Colors.success },
  info: { icon: 'info', color: Colors.info },
  warning: { icon: 'warning', color: Colors.warning },
  bonus: { icon: 'star', color: Colors.accent },
  referral: { icon: 'people', color: Colors.secondary },
};

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function NotificationItem({ notification, onPress }: NotificationItemProps) {
  const config = typeConfig[notification.type];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.item,
        !notification.read && styles.unread,
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.iconBg, { backgroundColor: config.color + '18' }]}>
        <MaterialIcons name={config.icon as any} size={20} color={config.color} />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{notification.title}</Text>
        <Text style={styles.message} numberOfLines={2}>{notification.message}</Text>
        <Text style={styles.time}>{timeAgo(notification.createdAt)}</Text>
      </View>
      {!notification.read ? <View style={styles.dot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    alignItems: 'flex-start',
  },
  unread: { backgroundColor: Colors.primaryLight + '40' },
  iconBg: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  content: { flex: 1, gap: 2 },
  title: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.textPrimary },
  message: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 18 },
  time: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    marginTop: 6,
    flexShrink: 0,
  },
});
