import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { supabase } from '../lib/supabase';

type NotificationRow = { id: string; type: 'new_event' | 'new_follower'; read_at: string | null; created_at: string; actor: { name: string } | null; event: { title: string } | null };

export function NotificationsScreen({ user, onUnreadChange }: { user: { id: string } | null; onUnreadChange: (count: number) => void }) {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const focused = useIsFocused();

  const load = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    const { data } = await supabase.from('notifications').select('id, type, read_at, created_at, actor:actor_id(name), event:event_id(title)').eq('recipient_id', user.id).order('created_at', { ascending: false }).limit(50);
    const rows = (data ?? []) as unknown as NotificationRow[];
    setItems(rows);
    onUnreadChange(rows.filter((item) => !item.read_at).length);
    setRefreshing(false);
  }, [user, onUnreadChange]);

  React.useEffect(() => { if (focused) load(); }, [focused, load]);

  const markRead = async (item: NotificationRow) => {
    if (item.read_at) return;
    await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', item.id).eq('recipient_id', user?.id);
    setItems((current) => current.map((row) => row.id === item.id ? { ...row, read_at: new Date().toISOString() } : row));
    onUnreadChange(items.filter((row) => !row.read_at && row.id !== item.id).length);
  };

  return <ScrollView style={styles.container} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} colors={['#1B653E']} />}><Text style={styles.kicker}>ATIVIDADE</Text><Text style={styles.title}>Notificações</Text>{items.length === 0 ? <Text style={styles.empty}>Nenhuma novidade por enquanto.</Text> : items.map((item) => <TouchableOpacity key={item.id} style={[styles.item, !item.read_at && styles.unread]} onPress={() => markRead(item)}><View style={styles.dot} /><Text style={styles.text}>{item.type === 'new_follower' ? `${item.actor?.name ?? 'Alguém'} começou a seguir você.` : `${item.actor?.name ?? 'Alguém'} publicou o evento ${item.event?.title ?? 'novo evento'}.`}</Text></TouchableOpacity>)}</ScrollView>;
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#F5F6F1' }, content: { padding: 22, paddingTop: 55, paddingBottom: 110 }, kicker: { color: '#6F7D72', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 }, title: { color: '#173A2A', fontSize: 29, fontWeight: '800', marginTop: 7 }, empty: { color: '#6F7D72', marginTop: 35, textAlign: 'center' }, item: { backgroundColor: '#FFF', borderRadius: 14, padding: 16, marginTop: 12, flexDirection: 'row', alignItems: 'center' }, unread: { backgroundColor: '#E7F1E5' }, dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#1B653E', marginRight: 12 }, text: { flex: 1, color: '#405047', fontSize: 13, lineHeight: 19 } });