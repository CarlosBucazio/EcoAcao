import { RefreshControl, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSettings } from '../../context/AppSettingsContext';
import { NotificationRow } from '../../components/notifications/NotificationListItem';
import { NotificationListItem } from '../../components/notifications/NotificationListItem';

type NotificationsScreenProps = {
  items: NotificationRow[];
  refreshing: boolean;
  load: () => Promise<void>;
  markRead: (item: NotificationRow) => Promise<void>;
};

export function NotificationsScreen({ items, refreshing, load, markRead }: NotificationsScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale } = useAppSettings();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      nestedScrollEnabled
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
            onPress={() => { void markRead(item); }}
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
    flexGrow: 1,
    paddingBottom: 24,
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