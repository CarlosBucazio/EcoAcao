import { useCallback, useEffect, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { NotificationRow } from '../components/notifications/NotificationListItem';
import { showError } from '../lib/errors';

export function useNotifications(user: { id: string } | null, onUnreadChange: (count: number) => void) {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const focused = useIsFocused();

  const load = useCallback(async () => {
    if (!user || !hasSupabaseConfig) {
      setItems([]);
      onUnreadChange(0);
      return;
    }
    setRefreshing(true);
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('id, type, read_at, created_at, actor:actor_id(name), event:event_id(title)')
        .eq('recipient_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        showError('Não foi possível carregar as notificações', error);
        return;
      }

      const notifications = (data ?? []) as unknown as NotificationRow[];
      setItems(notifications);
      updateUnreadCount(notifications);
    } catch (error) {
      showError('Não foi possível carregar as notificações', error);
    } finally {
      setRefreshing(false);
    }
  }, [user, onUnreadChange]);

  useEffect(() => {
    if (focused) load();
  }, [focused, load]);

  const updateUnreadCount = (notifications: NotificationRow[]) => {
    const unreadCount = notifications.filter((notification) => !notification.read_at).length;
    onUnreadChange(unreadCount);
  };

  const markRead = async (item: NotificationRow) => {
    if (item.read_at || !hasSupabaseConfig || !user) return;

    const readAt = new Date().toISOString();
    const { error } = await supabase
      .from('notifications')
      .update({ read_at: readAt })
      .eq('id', item.id)
      .eq('recipient_id', user.id);
    if (error) {
      showError('Não foi possível marcar a notificação como lida', error);
      return;
    }

    setItems((current) => {
      const updatedItems = current.map((row) => (row.id === item.id ? { ...row, read_at: readAt } : row));
      updateUnreadCount(updatedItems);
      return updatedItems;
    });
  };

  return { items, refreshing, load, markRead };
}
