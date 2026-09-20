import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type EmptyProfileStateProps = { colors: AppColors; fontScale: number };

export function EmptyProfileState({ colors, fontScale }: EmptyProfileStateProps) {
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.emptyState}>
        <View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.emptyIconText, { color: colors.primary }]}>o</Text>
        </View>
        <Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>SUA JORNADA</Text>
        <Text style={[styles.emptyTitle, { color: colors.text, fontSize: 23 * fontScale }]}>Seu perfil ainda está vazio</Text>
        <Text style={[styles.emptyText, { color: colors.muted, fontSize: 14 * fontScale }]}>Crie uma conta para guardar sua bio, acompanhar seus pontos e registrar suas horas complementares.</Text>
        <Text style={[styles.emptyHint, { color: colors.primary, fontSize: 12 * fontScale }]}>Acesse a aba Conta para começar.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 34 },
  emptyIcon: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  emptyIconText: { fontSize: 32, fontWeight: '800' },
  kicker: { fontWeight: '700', letterSpacing: 1.5 },
  emptyTitle: { fontWeight: '800', textAlign: 'center', marginTop: 10 },
  emptyText: { lineHeight: 21, textAlign: 'center', marginTop: 10 },
  emptyHint: { fontWeight: '800', textAlign: 'center', marginTop: 22 },
});
