import { StyleSheet, Text, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type HomeHeaderProps = {
  colors: AppColors;
  fontScale: number;
  points: number;
  greeting: string;
};

export function HomeHeader({ colors, fontScale, points, greeting }: HomeHeaderProps) {
  return (
    <View style={styles.topRow}>
      <View>
        <Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>{greeting}</Text>
        <Text style={[styles.title, { color: colors.text, fontSize: 29 * fontScale }]}>Pequenas ações,{'\n'}grandes mudanças.</Text>
      </View>
      <View style={[styles.pointsBubble, { backgroundColor: colors.primarySoft }]}>
        <Text style={[styles.pointsNumber, { color: colors.primary }]}>{points}</Text>
        <Text style={[styles.pointsLabel, { color: colors.muted }]}>pontos</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  kicker: { fontWeight: '700', letterSpacing: 1.5 },
  title: { fontSize: 29, lineHeight: 33, fontWeight: '800', marginTop: 8 },
  pointsBubble: { borderRadius: 30, width: 62, height: 62, alignItems: 'center', justifyContent: 'center' },
  pointsNumber: { fontWeight: '800', fontSize: 19 },
  pointsLabel: { fontSize: 10 },
});
