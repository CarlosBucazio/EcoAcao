import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type ProfileMenuProps = {
  visible: boolean;
  colors: AppColors;
  fontScale: number;
  editLabel: string;
  settingsLabel: string;
  logoutLabel: string;
  onEdit: () => void;
  onOpenSettings: () => void;
  onSignOut: () => void;
};

export function ProfileMenu({ visible, colors, fontScale, editLabel, settingsLabel, logoutLabel, onEdit, onOpenSettings, onSignOut }: ProfileMenuProps) {
  if (!visible) return null;
  return (
    <View style={[styles.menu, { backgroundColor: colors.surface, shadowColor: colors.text }]}>
      <TouchableOpacity style={styles.item} onPress={onEdit}><Text style={[styles.itemText, { color: colors.text, fontSize: 13 * fontScale }]}>{editLabel}</Text></TouchableOpacity>
      <TouchableOpacity style={styles.item} onPress={onOpenSettings}><Text style={[styles.itemText, { color: colors.text, fontSize: 13 * fontScale }]}>{settingsLabel}</Text></TouchableOpacity>
      <TouchableOpacity style={styles.item} onPress={onSignOut}><Text style={[styles.itemText, { color: colors.danger, fontSize: 13 * fontScale }]}>{logoutLabel}</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  menu: { position: 'absolute', right: 22, top: 105, zIndex: 5, borderRadius: 12, paddingVertical: 5, width: 210, shadowOpacity: 0.15, shadowRadius: 8, elevation: 5 },
  item: { paddingHorizontal: 16, paddingVertical: 13 },
  itemText: { fontWeight: '700' },
});
