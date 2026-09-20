import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EventItem } from '../../types/navigation';

type HistoryCardProps = { event: EventItem };

export function HistoryCard({ event }: HistoryCardProps) {
  return (
    <View style={styles.historyCard}>
      <View style={styles.historyIcon}><Text style={styles.historyIconText}>{event.category === 'Descarte' ? 'D' : 'R'}</Text></View>
      <View style={styles.historyCopy}>
        <Text style={styles.historyTitle}>{event.title}</Text>
        <Text style={styles.historyDate}>{event.date}  |  {event.hours}h complementares</Text>
      </View>
      <Text style={styles.historyPoints}>+{event.points}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  historyCard: { backgroundColor: '#FFF', borderRadius: 13, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 9, borderWidth: 1, borderColor: '#E6EAE4' },
  historyIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#E3EFE0', alignItems: 'center', justifyContent: 'center' },
  historyIconText: { color: '#1B653E', fontWeight: '800', fontSize: 17 },
  historyCopy: { flex: 1, marginLeft: 11 },
  historyTitle: { color: '#173A2A', fontWeight: '700', fontSize: 13 },
  historyDate: { color: '#8B9890', fontSize: 10, marginTop: 4 },
  historyPoints: { color: '#1B653E', fontWeight: '800', fontSize: 15 },
});
