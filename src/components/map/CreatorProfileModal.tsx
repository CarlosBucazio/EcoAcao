import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type CreatorProfileModalProps = {
  visible: boolean;
  creatorName: string;
  following: boolean;
  onToggleFollow: () => void;
  onClose: () => void;
};

export function CreatorProfileModal({ visible, creatorName, following, onToggleFollow, onClose }: CreatorProfileModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          <Text style={styles.title}>{creatorName}</Text>
          <Text style={styles.subtitle}>Perfil do criador do evento</Text>
          <TouchableOpacity style={styles.confirm} onPress={onToggleFollow}>
            <Text style={styles.confirmText}>{following ? 'Deixar de seguir' : 'Seguir'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose}><Text style={styles.cancel}>Fechar</Text></TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(16, 42, 29, 0.45)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#FFF', padding: 22, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  title: { fontSize: 21, fontWeight: '800', marginBottom: 14, color: '#173A2A' },
  subtitle: { color: '#6F7D72', marginBottom: 16 },
  confirm: { backgroundColor: '#1B653E', alignItems: 'center', borderRadius: 10, padding: 14 },
  confirmText: { color: '#FFF', fontWeight: '800' },
  cancel: { color: '#6F7D72', textAlign: 'center', marginTop: 14, fontWeight: '700' },
});
