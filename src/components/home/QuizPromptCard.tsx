import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type QuizPromptCardProps = {
  colors: { primarySoft: string; primary: string; text: string; muted: string };
  onPress: () => void;
};

export function QuizPromptCard({ colors, onPress }: QuizPromptCardProps) {
  return (
    <TouchableOpacity style={[styles.card, { backgroundColor: colors.primarySoft }]} onPress={onPress}>
      <View style={[styles.mark, { backgroundColor: colors.primary }]}><Text style={styles.markText}>?</Text></View>
      <View style={styles.copy}>
        <Text style={styles.eyebrow}>DESAFIO DA SEMANA</Text>
        <Text style={[styles.title, { color: colors.text }]}>Quiz da sustentabilidade</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>Teste seus conhecimentos e ganhe +10 pontos.</Text>
      </View>
      <Text style={[styles.arrow, { color: colors.primary }]}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#E3EFE0', borderRadius: 16, padding: 17, flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  mark: { backgroundColor: '#1B653E', width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  markText: { color: '#FFF', fontSize: 25, fontWeight: '800' },
  copy: { flex: 1, marginLeft: 13 },
  eyebrow: { color: '#63816C', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#173A2A', fontSize: 16, fontWeight: '800', marginTop: 3 },
  subtitle: { color: '#617066', fontSize: 11, marginTop: 3 },
  arrow: { color: '#1B653E', fontSize: 28 },
});
