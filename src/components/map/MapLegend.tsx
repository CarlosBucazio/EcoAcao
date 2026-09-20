import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LocationType } from '../../types/navigation';
import { MARKER_COLORS, legendLabel } from './mapConstants';

type MapLegendProps = {
  types?: LocationType[];
  textColor?: string;
  style?: object;
};

export function MapLegend({ types = ['event', 'disposal', 'plantSale'], textColor, style }: MapLegendProps) {
  return (
    <View style={[styles.legend, style]}>
      {types.map((type) => (
        <View key={type} style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: MARKER_COLORS[type] }]} />
          <Text style={[styles.legendText, textColor ? { color: textColor } : null]}>{legendLabel(type)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 9, height: 9, borderRadius: 5, marginRight: 7 },
  legendText: { color: '#405047', fontSize: 11, fontWeight: '600' },
});
