import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';
import { EventItem } from '../../types/navigation';

type EventCardProps = {
  event: EventItem;
  registered: boolean;
  colors: AppColors;
  onPress: () => void;
};

export function EventCard({ event, registered, colors, onPress }: EventCardProps) {
  return (
    <TouchableOpacity style={[styles.eventCard, { backgroundColor: colors.surface, borderColor: colors.border }]} activeOpacity={0.9} onPress={onPress}>
      <Image source={typeof event.image === 'number' ? event.image : { uri: event.image }} style={styles.eventImage} />
      <View style={styles.eventBody}>
        <View style={styles.eventHeaderRow}>
          <Text style={styles.category}>{event.category.toUpperCase()}</Text>
          {registered && <Text style={[styles.registeredTag, { color: colors.primary }]}>INSCRITO</Text>}
        </View>
        <Text style={[styles.eventTitle, { color: colors.text }]}>{event.title}</Text>
        <Text style={[styles.eventMeta, { color: colors.text }]}>{event.date}  |  +{event.points} pts</Text>
        <Text style={[styles.eventLocation, { color: colors.muted }]}>{event.location}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  eventCard: { width: 260, borderRadius: 16, overflow: 'hidden', borderWidth: 1 },
  eventImage: { width: '100%', height: 125 },
  eventBody: { padding: 14 },
  eventHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  registeredTag: { fontSize: 9, fontWeight: '800' },
  category: { color: '#C56A35', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  eventTitle: { fontSize: 17, fontWeight: '800', marginTop: 5 },
  eventMeta: { fontSize: 12, marginTop: 9 },
  eventLocation: { fontSize: 11, marginTop: 6 },
});

