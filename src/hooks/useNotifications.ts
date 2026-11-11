import { useCallback, useEffect, useRef, useState } from 'react';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { NotificationRow } from '../components/notifications/NotificationListItem';
import { showError } from '../lib/errors';

export function useNotifications(user: { id: string } | null) {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const requestSequence = useRef(0);
  const currentUserId = useRef(user?.id);
  currentUserId.current = user?.id;

  const load = useCallback(async () => {
    const requestId = ++requestSequence.current;
    const requestedUserId = user?.id;
    if (!user || !hasSupabaseConfig) {
      setItems([]);
      setUnreadCount(0);
      setRefreshing(false);
      return;
    }

    setRefreshing(true);
    try {
      const [notificationsResult, unreadResult] = await Promise.all([
        supabase.rpc('get_notifications'),
        supabase
          .from('notifications')
          .select('id', { count: 'exact', head: true })
          .eq('recipient_id', user.id)
          .is('read_at', null),
      ]);

      if (requestId !== requestSequence.current || currentUserId.current !== requestedUserId) return;
      if (notificationsResult.error) {
        showError('Não foi possível carregar as notificações', notificationsResult.error);
        return;
      }
      if (unreadResult.error) {
        showError('Não foi possível atualizar o contador de notificações', unreadResult.error);
        return;
      }

      setItems((notificationsResult.data ?? []) as NotificationRow[]);
      setUnreadCount(unreadResult.count ?? 0);
    } catch (error) {
      if (requestId === requestSequence.current && currentUserId.current === requestedUserId) {
        showError('Não foi possível carregar as notificações', error);
      }
    } finally {
      if (requestId === requestSequence.current) setRefreshing(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user || !hasSupabaseConfig) {
      setItems([]);
      setUnreadCount(0);
      return;
    }

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${user.id}`,
        },
        () => { void load(); },
      )
      .subscribe((status: string) => {
        if (status === 'SUBSCRIBED') void load();
      });
    void load();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user?.id, load]);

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

    setItems((current) => current.map((row) => (row.id === item.id ? { ...row, read_at: readAt } : row)));
    setUnreadCount((current) => Math.max(0, current - 1));
  };

  return { items, refreshing, unreadCount, load, markRead };
}
