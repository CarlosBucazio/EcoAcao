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
    <ScrollView
      horizontal
      style={styles.filterScroller}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filters}
    >
      {filters.map((item) => {
        const active = activeFilters.includes(item);
        return (
          <TouchableOpacity
            key={item}
            onPress={() => onToggle(item)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${item}, filtro ${active ? 'ativo' : 'inativo'}`}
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
  filterScroller: { height: 64, flexGrow: 0, flexShrink: 0 },
  filters: { alignItems: 'center', gap: 8, paddingVertical: 12 },
  filter: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  filterText: { fontSize: 12, fontWeight: '600' },
  filterTextActive: { color: '#FFF' },
});
