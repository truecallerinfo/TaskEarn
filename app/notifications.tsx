// Powered by OnSpace.AI
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../hooks/useAuth';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationItem } from '../components';
import { Colors, Spacing, FontSize, FontWeight } from '../constants/theme';

export default function NotificationsScreen() {
  const { user } = useAuth();
  const { getUserNotifications, markAsRead, markAllAsRead, unreadCount, loadNotifications } = useNotifications();

  useEffect(() => {
    if (user) loadNotifications(user.id);
  }, [user?.id]);

  if (!user) return null;
  const notifs = getUserNotifications(user.id);

  return (
    <View style={styles.container}>
      {unreadCount > 0 ? (
        <View style={styles.topBar}>
          <Text style={styles.unreadText}>{unreadCount} unread</Text>
          <Pressable onPress={() => markAllAsRead(user.id)}>
            <Text style={styles.markAll}>Mark all read</Text>
          </Pressable>
        </View>
      ) : null}
      <FlatList
        data={notifs}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <NotificationItem notification={item} onPress={() => markAsRead(item.id)} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialIcons name="notifications-none" size={64} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptyText}>You are all caught up!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.borderLight,
  },
  unreadText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  markAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
  empty: { alignItems: 'center', paddingTop: 100, gap: Spacing.md },
  emptyTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.semibold, color: Colors.textSecondary },
  emptyText: { fontSize: FontSize.md, color: Colors.textMuted },
});
