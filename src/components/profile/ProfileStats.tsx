import { StyleSheet, Text, View } from 'react-native';

type ProfileStatsProps = {
  totalPoints: number;
  completedEventsCount: number;
  totalHours: number;
};

export function ProfileStats({ totalPoints, completedEventsCount, totalHours }: ProfileStatsProps) {
  return (
    <View style={styles.stats}>
      <View><Text style={styles.statNumber}>{totalPoints}</Text><Text style={styles.statLabel}>PONTOS</Text></View>
      <View style={styles.statLine} />
      <View><Text style={styles.statNumber}>{completedEventsCount}</Text><Text style={styles.statLabel}>AÇÕES</Text></View>
      <View style={styles.statLine} />
      <View><Text style={styles.statNumber}>{totalHours}h</Text><Text style={styles.statLabel}>HORAS</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { backgroundColor: '#1B653E', borderRadius: 16, paddingVertical: 17, marginTop: 22, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  statNumber: { color: '#FFF', fontSize: 21, fontWeight: '800', textAlign: 'center' },
  statLabel: { color: '#B7D7B7', fontSize: 9, fontWeight: '700', marginTop: 3, textAlign: 'center', letterSpacing: 1 },
  statLine: { width: 1, height: 28, backgroundColor: '#55906A' },
});
