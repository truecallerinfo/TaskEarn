// Powered by OnSpace.AI
import React, { createContext, useState, useCallback, ReactNode } from 'react';
import { supabase } from '../services/supabase';
import { Notification, mapDbNotification } from '../services/types';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loadNotifications: (userId: string) => Promise<void>;
  getUserNotifications: (userId: string) => Notification[];
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: (userId: string) => Promise<void>;
  addNotification: (notif: Omit<Notification, 'id' | 'createdAt' | 'read'>) => Promise<void>;
}

export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const loadNotifications = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) setNotifications(data.map(mapDbNotification));
  }, []);

  const getUserNotifications = (userId: string) =>
    notifications.filter(n => n.userId === userId);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = async (userId: string) => {
    await supabase.from('notifications').update({ read: true })
      .eq('user_id', userId).eq('read', false);
    setNotifications(prev => prev.map(n => n.userId === userId ? { ...n, read: true } : n));
  };

  const addNotification = async (notifData: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const { data } = await supabase.from('notifications').insert({
      user_id: notifData.userId,
      title: notifData.title,
      message: notifData.message,
      type: notifData.type,
      read: false,
    }).select().single();
    if (data) setNotifications(prev => [mapDbNotification(data), ...prev]);
  };

  return (
    <NotificationContext.Provider value={{
      notifications, unreadCount,
      loadNotifications,
      getUserNotifications, markAsRead, markAllAsRead, addNotification,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}
