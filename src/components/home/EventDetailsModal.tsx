import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';
import { EventItem } from '../../types/navigation';
import { ModalSheet } from '../shared/ModalSheet';

type EventDetailsModalProps = {
  event: EventItem | null;
  registered: boolean;
  colors: AppColors;
  onRegister: () => void;
  onClose: () => void;
};

export function EventDetailsModal({ event, registered, colors, onRegister, onClose }: EventDetailsModalProps) {
  return (
    <ModalSheet visible={Boolean(event)} colors={colors} onClose={onClose}>
      {event && (
        <>
          <Text style={[styles.eyebrow, { color: colors.muted }]}>{event.category.toUpperCase()}</Text>
          <Text style={[styles.title, { color: colors.text }]}>{event.title}</Text>
          <Text style={[styles.meta, { color: colors.muted }]}>{event.date}  |  {event.location}</Text>
          <Text style={[styles.description, { color: colors.text }]}>Cadastre-se para participar desta ação e apresente esta tela quando chegar ao local.</Text>
          {registered ? (
            <View style={[styles.confirmedBox, { backgroundColor: colors.primarySoft }]}>
              <Text style={[styles.confirmedTitle, { color: colors.primary }]}>✓ Cadastro confirmado</Text>
              <Text style={[styles.confirmedSub, { color: colors.muted }]}>Você está inscrito neste evento. Veja seu código de acesso em Perfil › Minhas participações.</Text>
            </View>
          ) : (
            <TouchableOpacity style={[styles.registerButton, { backgroundColor: colors.primary }]} onPress={onRegister}>
              <Text style={styles.registerButtonText}>Fazer check-in</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.close, { color: colors.muted }]}>Fechar</Text>
          </TouchableOpacity>
        </>
      )}
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  title: { fontSize: 23, fontWeight: '800', marginTop: 7 },
  meta: { fontSize: 12, marginTop: 8 },
  description: { fontSize: 13, lineHeight: 19, marginTop: 18 },
  confirmedBox: { borderRadius: 12, padding: 14, marginTop: 20 },
  confirmedTitle: { fontWeight: '800' },
  confirmedSub: { fontSize: 12, marginTop: 4 },
  registerButton: { borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 20 },
  registerButtonText: { color: '#FFF', fontWeight: '800' },
  close: { fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 16 },
});

