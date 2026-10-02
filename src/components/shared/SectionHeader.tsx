import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type SectionHeaderProps = {
  title: string;
  colors: AppColors;
  fontScale: number;
  rightLabel?: string;
  onPressRight?: () => void;
};

// Title + optional action/label used at the top of home sections (events, videos, etc).
export function SectionHeader({ title, colors, fontScale, rightLabel, onPressRight }: SectionHeaderProps) {
  const rightText = rightLabel ? (
    <Text style={[styles.rightLabel, { color: colors.primary, fontSize: 12 * fontScale }]}>{rightLabel}</Text>
  ) : null;

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text, fontSize: 19 * fontScale }]}>{title}</Text>
      {onPressRight ? <TouchableOpacity onPress={onPressRight}>{rightText}</TouchableOpacity> : rightText}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontWeight: '800' },
  rightLabel: { fontWeight: '700' },
});
