import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useAppSettings } from '../../context/AppSettingsContext';
import { NotificationListItem, NotificationRow } from '../../components/notifications/NotificationListItem';

export function NotificationsScreen({ user, onUnreadChange }: { user: { id: string } | null; onUnreadChange: (count: number) => void }) {
  const { colors, fontScale } = useAppSettings();
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const focused = useIsFocused();

  const load = useCallback(async () => {
    if (!user) return;

    setRefreshing(true);

    try {
      const { data } = await supabase
        .from('notifications')
        .select('id, type, read_at, created_at, actor:actor_id(name), event:event_id(title)')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      const notifications = (data ?? []) as unknown as NotificationRow[];
      setItems(notifications);
      updateUnreadCount(notifications);
    } finally {
      setRefreshing(false);
    }
  }, [user, onUnreadChange]);

  React.useEffect(() => {
    if (focused) load();
  }, [focused, load]);

  const markRead = async (item: NotificationRow) => {
    if (item.read_at) return;

    const readAt = new Date().toISOString();
    await supabase
      .from('notifications')
      .update({ read_at: readAt })
      .eq('id', item.id)
      .eq('recipient_id', user?.id);

    setItems((current) => {
      const updatedItems = current.map((row) => (
        row.id === item.id ? { ...row, read_at: readAt } : row
      ));

      updateUnreadCount(updatedItems);
      return updatedItems;
    });
  };

  function updateUnreadCount(notifications: NotificationRow[]) {
    const unreadCount = notifications.filter((notification) => !notification.read_at).length;
    onUnreadChange(unreadCount);
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={load}
          colors={[colors.primary]}
        />
      }
    >
      <Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>ATIVIDADE</Text>
      <Text style={[styles.title, { color: colors.text, fontSize: 29 * fontScale }]}>Notificações</Text>

      {items.length === 0 ? (
        <Text style={[styles.empty, { color: colors.muted, fontSize: 14 * fontScale }]}>Nenhuma novidade por enquanto.</Text>
      ) : (
        items.map((item) => (
          <NotificationListItem
            key={item.id}
            notification={item}
            colors={colors}
            fontScale={fontScale}
            onPress={() => markRead(item)}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F1',
  },
  content: {
    padding: 22,
    paddingTop: 55,
    paddingBottom: 110,
  },
  kicker: {
    color: '#6F7D72',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  title: {
    color: '#173A2A',
    fontSize: 29,
    fontWeight: '800',
    marginTop: 7,
  },
  empty: {
    color: '#6F7D72',
    marginTop: 35,
    textAlign: 'center',
  },
});