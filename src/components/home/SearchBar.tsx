import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type SearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  colors: AppColors;
  fontScale: number;
};

export function SearchBar({ value, onChangeText, colors, fontScale }: SearchBarProps) {
  return (
    <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Ionicons name="search" size={19} color={colors.primary} />
      <TextInput
        placeholder="Buscar eventos, dicas..."
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel="Buscar eventos e dicas"
        style={[styles.searchInput, { color: colors.text, fontSize: 14 * fontScale }]}
      />
      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Limpar pesquisa"
          style={styles.clearButton}
        >
          <Ionicons name="close-circle" size={19} color={colors.muted} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: { backgroundColor: '#FFF', borderRadius: 14, height: 52, marginTop: 26, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderWidth: 1, borderColor: '#E3E8E2' },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: '#173A2A' },
  clearButton: { padding: 4, marginLeft: 4 },
});
