import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';
import { EventItem } from '../../types/navigation';

type RegistrationSuccessModalProps = {
  event: EventItem | null;
  checkinCode: string | null;
  colors: AppColors;
  onClose: () => void;
};

export function RegistrationSuccessModal({ event, checkinCode, colors, onClose }: RegistrationSuccessModalProps) {
  return (
    <Modal visible={Boolean(event)} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={styles.badgeIcon}>✓</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Cadastro concluído!</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>Você garantiu sua vaga em</Text>
          {event && (
            <>
              <Text style={[styles.eventTitle, { color: colors.text }]}>{event.title}</Text>
              <Text style={[styles.eventMeta, { color: colors.muted }]}>{event.date}  |  {event.location}</Text>
            </>
          )}
          <View style={[styles.codeBox, { backgroundColor: colors.primarySoft, borderColor: colors.border }]}>
            <Text style={[styles.codeLabel, { color: colors.muted }]}>SEU CÓDIGO DE ACESSO</Text>
            <Text style={[styles.code, { color: colors.primary }]}>{checkinCode ?? '------'}</Text>
            <Text style={[styles.codeHint, { color: colors.muted }]}>Apresente este código na entrada do evento no dia.</Text>
          </View>
          <Text style={[styles.foundHint, { color: colors.muted }]}>Este cadastro também ficou salvo em Perfil › Minhas participações.</Text>
          <TouchableOpacity style={[styles.closeButton, { backgroundColor: colors.primary }]} onPress={onClose}>
            <Text style={styles.closeButtonText}>Show de bola!</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(16, 42, 29, 0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { borderRadius: 24, padding: 26, width: '100%', maxWidth: 360, alignItems: 'center' },
  badge: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  badgeIcon: { color: '#FFF', fontSize: 30, fontWeight: '800' },
  title: { fontSize: 21, fontWeight: '800' },
  subtitle: { fontSize: 12, marginTop: 8 },
  eventTitle: { fontSize: 16, fontWeight: '800', marginTop: 6, textAlign: 'center' },
  eventMeta: { fontSize: 11, marginTop: 4, textAlign: 'center' },
  codeBox: { width: '100%', borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', paddingVertical: 18, alignItems: 'center', marginTop: 20 },
  codeLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  code: { fontSize: 30, fontWeight: '800', letterSpacing: 5, marginTop: 6 },
  codeHint: { fontSize: 10, marginTop: 8, textAlign: 'center', paddingHorizontal: 12 },
  foundHint: { fontSize: 10, marginTop: 16, textAlign: 'center' },
  closeButton: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 28, marginTop: 18, width: '100%', alignItems: 'center' },
  closeButtonText: { color: '#FFF', fontWeight: '800' },
});

