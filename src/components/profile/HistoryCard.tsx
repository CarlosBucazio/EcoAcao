import { StyleSheet, Text, View } from 'react-native';
import { EventItem } from '../../types/navigation';

type HistoryCardProps = { event: EventItem };

export function HistoryCard({ event }: HistoryCardProps) {
  return (
    <View style={styles.historyCard}>
      <View style={styles.historyTopRow}>
        <View style={styles.historyIcon}><Text style={styles.historyIconText}>{event.category.charAt(0).toUpperCase()}</Text></View>
        <View style={styles.historyCopy}>
          <Text style={styles.historyCategory}>{event.category.toUpperCase()}</Text>
          <Text style={styles.historyTitle}>{event.title}</Text>
          <Text style={styles.historyDate}>{event.date}  |  {event.location}</Text>
          {Boolean(event.hours) && <Text style={styles.historyDate}>{event.hours}h complementares</Text>}
        </View>
        <Text style={styles.historyPoints}>+{event.points}</Text>
      </View>
      {event.checkinCode && (
        <View style={styles.codeRow}>
          <Text style={styles.codeLabel}>CÓDIGO DE ACESSO</Text>
          <Text style={styles.code}>{event.checkinCode}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  historyCard: { backgroundColor: '#FFF', borderRadius: 13, padding: 12, marginBottom: 9, borderWidth: 1, borderColor: '#E6EAE4' },
  historyTopRow: { flexDirection: 'row', alignItems: 'center' },
  historyIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#E3EFE0', alignItems: 'center', justifyContent: 'center' },
  historyIconText: { color: '#1B653E', fontWeight: '800', fontSize: 17 },
  historyCopy: { flex: 1, marginLeft: 11 },
  historyCategory: { color: '#C56A35', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  historyTitle: { color: '#173A2A', fontWeight: '700', fontSize: 13, marginTop: 2 },
  historyDate: { color: '#8B9890', fontSize: 10, marginTop: 3 },
  historyPoints: { color: '#1B653E', fontWeight: '800', fontSize: 15 },
  codeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F2F6F1', borderRadius: 10, borderStyle: 'dashed', borderWidth: 1, borderColor: '#D8E0D7', paddingHorizontal: 12, paddingVertical: 8, marginTop: 11 },
  codeLabel: { color: '#6F7D72', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  code: { color: '#1B653E', fontSize: 15, fontWeight: '800', letterSpacing: 2 },
});

