import { StyleSheet, Text, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type MapHeaderProps = {
  colors: AppColors;
  fontScale: number;
  subtitle: string;
  topInset: number;
};

export function MapHeader({ colors, fontScale, subtitle, topInset }: MapHeaderProps) {
  return (
    <View style={[styles.header, { paddingTop: topInset + 16 }]}>
      <Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>EXPLORAR</Text>
      <Text style={[styles.title, { color: colors.text, fontSize: 29 * fontScale }]}>Mapa de impacto</Text>
      <Text style={[styles.subtitle, { color: colors.muted, fontSize: 13 * fontScale }]}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 22, paddingBottom: 18 },
  kicker: { fontWeight: '700', letterSpacing: 1.5 },
  title: { fontWeight: '800', marginTop: 7 },
  subtitle: { marginTop: 5 },
});
