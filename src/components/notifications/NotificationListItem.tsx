import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

export type NotificationRow = {
  id: string;
  type: 'welcome' | 'new_event' | 'new_follower' | 'event_registration' | 'new_participant' | 'event_created' | 'profile_view';
  read_at: string | null;
  created_at: string;
  actor_name: string | null;
  event_title: string | null;
};

type NotificationListItemProps = {
  notification: NotificationRow;
  colors: AppColors;
  fontScale: number;
  onPress: () => void;
};

export function NotificationListItem({ notification, colors, fontScale, onPress }: NotificationListItemProps) {
  const actorName = notification.actor_name ?? 'Alguém';
  const eventTitle = notification.event_title ?? 'evento';
  const messages = {
    welcome: 'Bem-vindo ao EcoAção! Seu cadastro foi concluído.',
    new_event: `${actorName} publicou o evento ${eventTitle}.`,
    new_follower: `${actorName} começou a seguir você.`,
    event_registration: `Seu cadastro no evento ${eventTitle} foi confirmado.`,
    new_participant: `${actorName} se cadastrou no seu evento ${eventTitle}.`,
    event_created: `Seu evento ${eventTitle} foi publicado com sucesso.`,
    profile_view: `${actorName} acessou seu perfil.`,
  };
  const message = messages[notification.type];

  return (
    <TouchableOpacity
      style={[
        styles.item,
        { backgroundColor: colors.surface },
        !notification.read_at && { backgroundColor: colors.primarySoft },
      ]}
      onPress={onPress}
    >
      <View style={[styles.dot, { backgroundColor: colors.primary }]} />
      <Text style={[styles.text, { color: colors.text, fontSize: 13 * fontScale }]}>{message}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#1B653E',
    marginRight: 12,
  },
  text: {
    flex: 1,
    color: '#405047',
    fontSize: 13,
    lineHeight: 19,
  },
});
