import { Image, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';
import { EVENT_CATEGORIES, EventCategory } from '../../data/categories';

type EventFormModalProps = {
  visible: boolean;
  colors: AppColors;
  title: string;
  onChangeTitle: (value: string) => void;
  description: string;
  onChangeDescription: (value: string) => void;
  category: EventCategory;
  onChangeCategory: (value: EventCategory) => void;
  cep: string;
  onChangeCep: (value: string) => void;
  onCepBlur: () => void;
  location: string;
  onChangeLocation: (value: string) => void;
  hours: string;
  onChangeHours: (value: string) => void;
  imageUri: string | null;
  onChooseImage: () => void;
  saving: boolean;
  onSave: () => void;
  onClose: () => void;
};

export function EventFormModal({
  visible, colors, title, onChangeTitle, description, onChangeDescription, category, onChangeCategory, cep, onChangeCep, onCepBlur,
  location, onChangeLocation, hours, onChangeHours, imageUri, onChooseImage, saving, onSave, onClose,
}: EventFormModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.modal, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.text }]}>Cadastrar novo evento</Text>
          <TextInput value={title} onChangeText={onChangeTitle} placeholder="Nome do evento" placeholderTextColor={colors.muted} style={[styles.input, { color: colors.text, borderColor: colors.border }]} />
          <TextInput value={description} onChangeText={onChangeDescription} placeholder="Descrição do evento" placeholderTextColor={colors.muted} multiline style={[styles.input, styles.textArea, { color: colors.text, borderColor: colors.border }]} />
          <Text style={[styles.label, { color: colors.muted }]}>Categoria do evento</Text>
          <View style={styles.categoryRow}>
            {EVENT_CATEGORIES.map((item) => (
              <TouchableOpacity key={item} onPress={() => onChangeCategory(item)} style={[styles.categoryChip, { borderColor: colors.border }, category === item && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                <Text style={[styles.categoryChipText, { color: colors.muted }, category === item && { color: '#FFF' }]}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput value={cep} onChangeText={onChangeCep} onBlur={onCepBlur} placeholder="CEP do local" placeholderTextColor={colors.muted} keyboardType="numeric" style={[styles.input, { color: colors.text, borderColor: colors.border }]} />
          <TextInput value={location} onChangeText={onChangeLocation} placeholder="Local preenchido pelo CEP" placeholderTextColor={colors.muted} style={[styles.input, { color: colors.text, borderColor: colors.border }]} />
          <TextInput value={hours} onChangeText={onChangeHours} placeholder="Duração em horas" placeholderTextColor={colors.muted} keyboardType="decimal-pad" style={[styles.input, { color: colors.text, borderColor: colors.border }]} />
          <TouchableOpacity style={styles.photoButton} onPress={onChooseImage}>
            <Text style={styles.photoText}>{imageUri ? 'Foto selecionada' : 'Selecionar foto do evento'}</Text>
          </TouchableOpacity>
          {imageUri && <Image source={{ uri: imageUri }} style={styles.preview} />}
          <TouchableOpacity style={[styles.confirm, { backgroundColor: colors.primary }]} onPress={onSave} disabled={saving}>
            <Text style={styles.confirmText}>{saving ? 'Salvando...' : 'Salvar evento'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose}><Text style={[styles.cancel, { color: colors.muted }]}>Cancelar</Text></TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(16, 42, 29, 0.45)', justifyContent: 'flex-end' },
  modal: { maxHeight: '92%', padding: 22, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  title: { fontSize: 21, fontWeight: '800', marginBottom: 14 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 10 },
  textArea: { minHeight: 70, textAlignVertical: 'top' },
  label: { fontSize: 11, fontWeight: '700', marginBottom: 8 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  categoryChip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  categoryChipText: { fontSize: 11, fontWeight: '700' },
  photoButton: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#1B653E', borderRadius: 10, padding: 13, alignItems: 'center', marginBottom: 10 },
  photoText: { color: '#1B653E', fontWeight: '800', fontSize: 12 },
  preview: { height: 90, borderRadius: 10, marginBottom: 10 },
  confirm: { alignItems: 'center', borderRadius: 10, padding: 14 },
  confirmText: { color: '#FFF', fontWeight: '800' },
  cancel: { textAlign: 'center', marginTop: 14, fontWeight: '700' },
});
