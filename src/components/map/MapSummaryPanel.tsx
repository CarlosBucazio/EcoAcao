import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type MapSummaryPanelProps = {
  colors: AppColors;
  countLabel: string;
  statusLabel: string;
  onAddEvent: () => void;
  style?: object;
};

export function MapSummaryPanel({ colors, countLabel, statusLabel, onAddEvent, style }: MapSummaryPanelProps) {
  return (
    <View style={[styles.panel, { backgroundColor: colors.surface }, style]}>
      <View>
        <Text style={[styles.panelTitle, { color: colors.text }]}>{countLabel}</Text>
        <Text style={[styles.panelSub, { color: colors.muted }]}>{statusLabel}</Text>
      </View>
      <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={onAddEvent}>
        <Text style={styles.addButtonText}>+ Cadastrar evento</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  panelTitle: { color: '#173A2A', fontWeight: '800', fontSize: 15 },
  panelSub: { color: '#8B9890', fontSize: 11, marginTop: 3 },
  addButton: { backgroundColor: '#1B653E', borderRadius: 10, paddingHorizontal: 13, paddingVertical: 11 },
  addButtonText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
});
