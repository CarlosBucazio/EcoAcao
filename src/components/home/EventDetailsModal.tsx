import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { EventItem } from '../../types/navigation';

type EventDetailsModalProps = {
  event: EventItem | null;
  registered: boolean;
  onRegister: () => void;
  onClose: () => void;
};

export function EventDetailsModal({ event, registered, onRegister, onClose }: EventDetailsModalProps) {
  return (
    <Modal visible={Boolean(event)} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          {event && (
            <>
              <Text style={styles.eyebrow}>{event.category.toUpperCase()}</Text>
              <Text style={styles.title}>{event.title}</Text>
              <Text style={styles.meta}>{event.date}  |  {event.location}</Text>
              <Text style={styles.description}>Cadastre-se para participar desta ação e apresente esta tela quando chegar ao local.</Text>
              {registered ? (
                <View style={styles.confirmedBox}>
                  <Text style={styles.confirmedTitle}>✓ Cadastro confirmado</Text>
                  <Text style={styles.confirmedSub}>Você está inscrito neste evento.</Text>
                </View>
              ) : (
                <TouchableOpacity style={styles.registerButton} onPress={onRegister}>
                  <Text style={styles.registerButtonText}>Fazer check-in</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.close}>Fechar</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(16, 42, 29, 0.45)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#FFF', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 22 },
  eyebrow: { color: '#6F7D72', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#173A2A', fontSize: 23, fontWeight: '800', marginTop: 7 },
  meta: { color: '#6F7D72', fontSize: 12, marginTop: 8 },
  description: { color: '#405047', fontSize: 13, lineHeight: 19, marginTop: 18 },
  confirmedBox: { backgroundColor: '#E7F1E5', borderRadius: 12, padding: 14, marginTop: 20 },
  confirmedTitle: { color: '#1B653E', fontWeight: '800' },
  confirmedSub: { color: '#47735B', fontSize: 12, marginTop: 4 },
  registerButton: { backgroundColor: '#1B653E', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 20 },
  registerButtonText: { color: '#FFF', fontWeight: '800' },
  close: { color: '#6F7D72', fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 16 },
});
