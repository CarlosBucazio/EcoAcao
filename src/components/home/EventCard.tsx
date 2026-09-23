import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { EventItem } from '../../types/navigation';

type EventCardProps = {
  event: EventItem;
  registered: boolean;
  colors: { surface: string; border: string };
  onPress: () => void;
};

export function EventCard({ event, registered, colors, onPress }: EventCardProps) {
  return (
    <TouchableOpacity style={[styles.eventCard, { backgroundColor: colors.surface, borderColor: colors.border }]} activeOpacity={0.9} onPress={onPress}>
      <Image source={{ uri: event.image }} style={styles.eventImage} />
      <View style={styles.eventBody}>
        <View style={styles.eventHeaderRow}>
          <Text style={styles.category}>{event.category.toUpperCase()}</Text>
          {registered && <Text style={styles.registeredTag}>INSCRITO</Text>}
        </View>
        <Text style={styles.eventTitle}>{event.title}</Text>
        <Text style={styles.eventMeta}>{event.date}  |  +{event.points} pts</Text>
        <Text style={styles.eventLocation}>{event.location}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  eventCard: { width: 260, backgroundColor: '#FFF', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#E6EAE4' },
  eventImage: { width: '100%', height: 125 },
  eventBody: { padding: 14 },
  eventHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  registeredTag: { color: '#1B653E', fontSize: 9, fontWeight: '800' },
  category: { color: '#C56A35', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  eventTitle: { color: '#173A2A', fontSize: 17, fontWeight: '800', marginTop: 5 },
  eventMeta: { color: '#617066', fontSize: 12, marginTop: 9 },
  eventLocation: { color: '#8B9890', fontSize: 11, marginTop: 6 },
});
