import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type FilterChipsProps<T extends string> = {
  filters: T[];
  activeFilters: T[];
  colors: AppColors;
  onToggle: (filter: T) => void;
};

export function FilterChips<T extends string>({ filters, activeFilters, colors, onToggle }: FilterChipsProps<T>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
      {filters.map((item) => {
        const active = activeFilters.includes(item);
        return (
          <TouchableOpacity
            key={item}
            onPress={() => onToggle(item)}
            style={[
              styles.filter,
              { borderColor: colors.border },
              active && { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
          >
            <Text style={[styles.filterText, { color: colors.muted }, active && styles.filterTextActive]}>{item}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  filters: { gap: 8, paddingVertical: 18 },
  filter: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 12, fontWeight: '600' },
  filterTextActive: { color: '#FFF' },
});
