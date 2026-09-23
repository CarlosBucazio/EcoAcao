import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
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
      <Text style={[styles.searchIcon, { color: colors.primary }]}>/</Text>
      <TextInput
        placeholder="Buscar eventos, dicas..."
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        style={[styles.searchInput, { color: colors.text, fontSize: 14 * fontScale }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: { backgroundColor: '#FFF', borderRadius: 14, height: 52, marginTop: 26, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderWidth: 1, borderColor: '#E3E8E2' },
  searchIcon: { color: '#1B653E', fontSize: 21, fontWeight: '800', transform: [{ rotate: '-20deg' }] },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: '#173A2A' },
});
