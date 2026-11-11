import { Image, Linking, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AuthenticatedUser } from '../../types/navigation';
import { AppColors } from '../../context/AppSettingsContext';
import { usePeopleSearch } from '../../hooks/usePeopleSearch';
import { hasSupabaseConfig } from '../../lib/supabase';

type PeopleSearchProps = {
  user: AuthenticatedUser;
  colors: AppColors;
  fontScale: number;
};

export function PeopleSearch({ user, colors, fontScale }: PeopleSearchProps) {
  const {
    query,
    setQuery,
    results,
    searching,
    selectedProfile,
    openProfile,
    closeProfile,
  } = usePeopleSearch(user);
  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text, fontSize: 18 * fontScale }]}>Buscar pessoas</Text>
      <TextInput
        accessibilityLabel="Buscar pessoas cadastradas"
        style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text, fontSize: 14 * fontScale }]}
        value={query}
        onChangeText={setQuery}
        placeholder="Digite um nome"
        placeholderTextColor={colors.muted}
        autoCapitalize="words"
        returnKeyType="search"
      />

      {!hasSupabaseConfig ? (
        <Text style={[styles.hint, { color: colors.muted }]}>Configure o Supabase para buscar perfis cadastrados.</Text>
      ) : query.trim().length < 2 ? (
        <Text style={[styles.hint, { color: colors.muted }]}>Digite pelo menos 2 caracteres para pesquisar.</Text>
      ) : searching ? (
        <Text style={[styles.hint, { color: colors.muted }]}>Buscando pessoas...</Text>
      ) : results.length === 0 ? (
        <Text style={[styles.hint, { color: colors.muted }]}>Nenhuma pessoa encontrada.</Text>
      ) : (
        results.map((profile) => (
          <Pressable
            key={profile.id}
            accessibilityRole="button"
            accessibilityLabel={`Abrir perfil de ${profile.name}`}
            onPress={() => { void openProfile(profile); }}
            style={[styles.result, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            {profile.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.resultAvatar} />
            ) : (
              <View style={[styles.resultAvatar, styles.initialAvatar, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.initial, { color: colors.primary }]}>{profile.name.charAt(0).toUpperCase()}</Text>
              </View>
            )}
            <View style={styles.resultText}>
              <Text style={[styles.name, { color: colors.text }]}>{profile.name}</Text>
              <Text numberOfLines={1} style={[styles.bio, { color: colors.muted }]}>{profile.bio || 'Sem descrição'}</Text>
            </View>
            <Text style={[styles.arrow, { color: colors.primary }]}>›</Text>
          </Pressable>
        ))
      )}

      <Modal visible={Boolean(selectedProfile)} transparent animationType="slide" onRequestClose={closeProfile}>
        {selectedProfile && (
          <View style={styles.modalOverlay}>
            <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
              <Pressable accessibilityRole="button" accessibilityLabel="Fechar perfil" onPress={closeProfile} style={styles.closeButton}>
                <Text style={[styles.closeText, { color: colors.muted }]}>Fechar</Text>
              </Pressable>
              {selectedProfile.avatar_url ? (
                <Image source={{ uri: selectedProfile.avatar_url }} style={styles.profileAvatar} />
              ) : (
                <View style={[styles.profileAvatar, styles.initialAvatar, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[styles.profileInitial, { color: colors.primary }]}>{selectedProfile.name.charAt(0).toUpperCase()}</Text>
                </View>
              )}
              <Text style={[styles.profileName, { color: colors.text, fontSize: 22 * fontScale }]}>{selectedProfile.name}</Text>
              <Text style={[styles.profileBio, { color: colors.muted, fontSize: 14 * fontScale }]}>
                {selectedProfile.bio || 'Esta pessoa ainda não adicionou uma descrição.'}
              </Text>
              <Text style={[styles.points, { color: colors.primary }]}>{selectedProfile.total_points} pontos EcoAção</Text>
              {Boolean(selectedProfile.instagram) && (
                <Pressable onPress={() => Linking.openURL(`https://instagram.com/${selectedProfile.instagram.replace('@', '')}`)}>
                  <Text style={[styles.instagram, { color: colors.primary }]}>{selectedProfile.instagram}</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 26 },
  title: { fontWeight: '800', marginBottom: 11 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 },
  hint: { fontSize: 12, lineHeight: 18, marginTop: 10 },
  result: { minHeight: 66, borderWidth: 1, borderRadius: 13, padding: 10, marginTop: 9, flexDirection: 'row', alignItems: 'center' },
  resultAvatar: { width: 42, height: 42, borderRadius: 21 },
  initialAvatar: { alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 18, fontWeight: '800' },
  resultText: { flex: 1, marginHorizontal: 11 },
  name: { fontSize: 14, fontWeight: '700' },
  bio: { fontSize: 11, marginTop: 3 },
  arrow: { fontSize: 25, fontWeight: '600', paddingHorizontal: 5 },
  modalOverlay: { flex: 1, justifyContent: 'center', padding: 22, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalCard: { alignItems: 'center', borderRadius: 20, padding: 24 },
  closeButton: { alignSelf: 'flex-end', paddingVertical: 4, paddingHorizontal: 2 },
  closeText: { fontSize: 13, fontWeight: '700' },
  profileAvatar: { width: 92, height: 92, borderRadius: 46, marginTop: 8 },
  profileInitial: { fontSize: 34, fontWeight: '800' },
  profileName: { fontWeight: '800', marginTop: 13, textAlign: 'center' },
  profileBio: { lineHeight: 20, marginTop: 9, textAlign: 'center' },
  points: { fontSize: 13, fontWeight: '800', marginTop: 15 },
  instagram: { fontSize: 13, fontWeight: '700', marginTop: 12 },
});
