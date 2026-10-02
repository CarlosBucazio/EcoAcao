import { Modal, Pressable, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { AccentColor, Language, useAppSettings } from '../../context/AppSettingsContext';

type SettingsModalProps = { visible: boolean; onClose: () => void };

export function SettingsModal({ visible, onClose }: SettingsModalProps) {
  const { themeMode, language, fontScale, accentColor, colors, t, setThemeMode, setLanguage, setFontScale, setAccentColor } = useAppSettings();
  const textSizeOptions: Array<{ value: number; label: string }> = [{ value: 0.9, label: t('small') }, { value: 1, label: t('medium') }, { value: 1.2, label: t('large') }];
  const languages: Array<{ value: Language; label: string }> = [{ value: 'pt-BR', label: t('portuguese') }, { value: 'en', label: t('english') }];
  const accents: Array<{ value: AccentColor; color: string }> = [{ value: 'green', color: '#1B653E' }, { value: 'blue', color: '#2364AA' }, { value: 'orange', color: '#C56A35' }];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.modal, { backgroundColor: colors.surface }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>{t('settings')}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t('cancel')} onPress={onClose}>
              <Text style={[styles.close, { color: colors.muted }]}>×</Text>
            </Pressable>
          </View>

          <Text style={[styles.section, { color: colors.muted }]}>{t('appearance')}</Text>
          <View style={[styles.row, { borderBottomColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.text }]}>{t('darkMode')}</Text>
            <Switch
              accessibilityLabel={t('darkMode')}
              value={themeMode === 'dark'}
              onValueChange={(enabled) => setThemeMode(enabled ? 'dark' : 'light')}
              trackColor={{ false: colors.border, true: colors.primarySoft }}
              thumbColor={themeMode === 'dark' ? colors.primary : '#FFFFFF'}
            />
          </View>

          <Text style={[styles.section, { color: colors.muted }]}>{t('language')}</Text>
          <View style={styles.options}>
            {languages.map((item) => (
              <TouchableOpacity
                key={item.value}
                accessibilityRole="button"
                accessibilityState={{ selected: language === item.value }}
                onPress={() => setLanguage(item.value)}
                style={[styles.option, { borderColor: colors.border }, language === item.value && { backgroundColor: colors.primary, borderColor: colors.primary }]}
              >
                <Text style={[styles.optionText, { color: language === item.value ? '#FFFFFF' : colors.text }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.section, { color: colors.muted }]}>{t('accessibility')}</Text>
          <Text style={[styles.subLabel, { color: colors.text }]}>{t('textSize')}</Text>
          <View style={styles.options}>
            {textSizeOptions.map((item) => (
              <TouchableOpacity
                key={item.value}
                accessibilityRole="button"
                accessibilityState={{ selected: fontScale === item.value }}
                onPress={() => setFontScale(item.value)}
                style={[styles.option, { borderColor: colors.border }, fontScale === item.value && { backgroundColor: colors.primary, borderColor: colors.primary }]}
              >
                <Text style={[styles.optionText, { color: fontScale === item.value ? '#FFFFFF' : colors.text, fontSize: 12 * item.value }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.subLabel, { color: colors.text }]}>{t('colors')}</Text>
          <View style={styles.colorOptions}>
            {accents.map((item) => (
              <TouchableOpacity
                key={item.value}
                accessibilityRole="button"
                accessibilityLabel={`${t('colors')}: ${item.value}`}
                onPress={() => setAccentColor(item.value)}
                style={[styles.colorButton, { backgroundColor: item.color }, accentColor === item.value && styles.selectedColor]}
              />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.45)', justifyContent: 'flex-end' },
  modal: { maxHeight: '88%', padding: 22, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 23, fontWeight: '800' },
  close: { fontSize: 30, lineHeight: 30 },
  section: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginTop: 24, marginBottom: 8, textTransform: 'uppercase' },
  row: { minHeight: 52, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 15, fontWeight: '700' },
  subLabel: { fontSize: 14, fontWeight: '700', marginBottom: 9 },
  options: { flexDirection: 'row', gap: 8 },
  option: { flex: 1, minHeight: 42, paddingHorizontal: 8, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  optionText: { fontWeight: '700', textAlign: 'center' },
  colorOptions: { flexDirection: 'row', gap: 14 },
  colorButton: { width: 38, height: 38, borderRadius: 19 },
  selectedColor: { borderWidth: 4, borderColor: '#FFFFFF', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 3, elevation: 4 },
});
