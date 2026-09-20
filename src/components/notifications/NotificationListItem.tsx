import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

export type NotificationRow = {
  id: string;
  type: 'new_event' | 'new_follower';
  read_at: string | null;
  created_at: string;
  actor: { name: string } | null;
  event: { title: string } | null;
};

type NotificationListItemProps = {
  notification: NotificationRow;
  colors: AppColors;
  fontScale: number;
  onPress: () => void;
};

export function NotificationListItem({ notification, colors, fontScale, onPress }: NotificationListItemProps) {
  const actorName = notification.actor?.name ?? 'Alguém';
  const message = notification.type === 'new_follower'
    ? `${actorName} começou a seguir você.`
    : `${actorName} publicou o evento ${notification.event?.title ?? 'novo evento'}.`;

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
