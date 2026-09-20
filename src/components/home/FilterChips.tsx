import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';

type FilterChipsProps = {
  filters: string[];
  activeFilter: string;
  onSelect: (filter: string) => void;
};

export function FilterChips({ filters, activeFilter, onSelect }: FilterChipsProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
      {filters.map((item) => (
        <TouchableOpacity key={item} onPress={() => onSelect(item)} style={[styles.filter, activeFilter === item && styles.filterActive]}>
          <Text style={[styles.filterText, activeFilter === item && styles.filterTextActive]}>{item}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  filters: { gap: 8, paddingVertical: 18 },
  filter: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#D8E0D7' },
  filterActive: { backgroundColor: '#1B653E', borderColor: '#1B653E' },
  filterText: { color: '#6F7D72', fontSize: 12, fontWeight: '600' },
  filterTextActive: { color: '#FFF' },
});
