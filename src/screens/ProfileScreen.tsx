import React, { useState } from 'react';
import { Alert, Image, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AuthenticatedUser } from '../types/navigation';
import { supabase } from '../lib/supabase';

export function ProfileScreen({ user, onSignOut }: { user: AuthenticatedUser | null; onSignOut: () => void }) {
  const [bio, setBio] = useState(user?.bio ?? '');
  const [avatar, setAvatar] = useState<string | null>(user?.avatarUrl ?? null);
  const [proof, setProof] = useState<string | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    if (user) {
      const { data } = await supabase.from('profiles').select('bio, total_points, avatar_url').eq('id', user.id).single();
      if (data) { setBio(data.bio ?? ''); setAvatar(data.avatar_url ?? null); }
    }
    setRefreshing(false);
  };

  const chooseProof = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert('Permissao necessaria', 'Autorize o acesso as fotos para enviar um comprovante.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled) { setProof(result.assets[0].uri); Alert.alert('Comprovante enviado', 'A organizacao vai analisar sua participacao.'); }
  };

  const saveProfile = async () => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ bio, updated_at: new Date().toISOString() }).eq('id', user.id);
    if (!error) setEditing(false);
    Alert.alert(error ? 'Nao foi possivel salvar' : 'Perfil salvo', error?.message ?? 'Suas informacoes foram atualizadas.');
  };

  const chooseAvatar = async () => {
    if (!user) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (result.canceled) return;
    const asset = result.assets[0];
    try {
      const file = await fetch(asset.uri).then((response) => response.blob());
      const path = `${user.id}/${Date.now()}-${asset.fileName ?? 'profile.jpg'}`;
      const upload = await supabase.storage.from('profile-images').upload(path, file, { contentType: asset.mimeType ?? 'image/jpeg', upsert: false });
      if (upload.error) throw upload.error;
      const publicUrl = supabase.storage.from('profile-images').getPublicUrl(path).data.publicUrl;
      const { error } = await supabase.from('profiles').update({ avatar_url: publicUrl, updated_at: new Date().toISOString() }).eq('id', user.id);
      if (error) throw error;
      setAvatar(publicUrl);
      Alert.alert('Foto salva', 'Sua foto de perfil foi atualizada.');
    } catch (error) { Alert.alert('Não foi possível salvar a foto', error instanceof Error ? error.message : 'Tente novamente.'); }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) { Alert.alert('Nao foi possivel sair', error.message); return; }
    setMenuVisible(false);
    onSignOut();
  };

  if (!user) return <View style={styles.container}><View style={styles.emptyState}><View style={styles.emptyIcon}><Text style={styles.emptyIconText}>o</Text></View><Text style={styles.kicker}>SUA JORNADA</Text><Text style={styles.emptyTitle}>Seu perfil ainda está vazio</Text><Text style={styles.emptyText}>Crie uma conta para guardar sua bio, acompanhar seus pontos e registrar suas horas complementares.</Text><Text style={styles.emptyHint}>Acesse a aba Conta para começar.</Text></View></View>;

  return <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={['#1B653E']} />}>
    <View style={styles.headerRow}><View><Text style={styles.kicker}>MINHA JORNADA</Text><Text style={styles.title}>Meu perfil</Text></View><TouchableOpacity style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: '#E3EFE0', alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Abrir menu do perfil" onPress={() => setMenuVisible((current) => !current)}><Text style={{ color: '#1B653E', fontSize: 22 }}>☰</Text></TouchableOpacity></View>
    {menuVisible && <View style={{ position: 'absolute', right: 22, top: 105, zIndex: 5, backgroundColor: '#FFF', borderRadius: 12, paddingVertical: 5, width: 170, shadowColor: '#173A2A', shadowOpacity: 0.15, shadowRadius: 8, elevation: 5 }}><TouchableOpacity style={{ paddingHorizontal: 16, paddingVertical: 13 }} onPress={() => { setEditing(true); setMenuVisible(false); }}><Text style={{ color: '#173A2A', fontSize: 13, fontWeight: '700' }}>Editar perfil</Text></TouchableOpacity><TouchableOpacity style={{ paddingHorizontal: 16, paddingVertical: 13 }} onPress={signOut}><Text style={{ color: '#B33A32', fontSize: 13, fontWeight: '700' }}>Sair da conta</Text></TouchableOpacity></View>}
    <View style={styles.profileHero}>{avatar ? <Image source={{ uri: avatar }} style={styles.avatar} /> : <View style={styles.avatarPlaceholder}><Text style={styles.avatarPlaceholderText}>{user.name.charAt(0).toUpperCase()}</Text></View>}<TouchableOpacity style={styles.avatarButton} onPress={chooseAvatar}><Text style={styles.avatarButtonText}>Editar foto</Text></TouchableOpacity><Text style={styles.name}>{user.name}</Text><Text style={styles.member}>{user.email}</Text></View>
    <View style={styles.stats}><View><Text style={styles.statNumber}>{user.totalPoints}</Text><Text style={styles.statLabel}>PONTOS</Text></View><View style={styles.statLine} /><View><Text style={styles.statNumber}>{user.completedEvents.length}</Text><Text style={styles.statLabel}>ACOES</Text></View><View style={styles.statLine} /><View><Text style={styles.statNumber}>0h</Text><Text style={styles.statLabel}>HORAS</Text></View></View>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Text style={styles.sectionTitle}>Sobre mim</Text>{editing && <TouchableOpacity onPress={saveProfile}><Text style={styles.save}>Salvar</Text></TouchableOpacity>}</View><TextInput style={[styles.bioInput, !editing && { backgroundColor: '#EEF1ED' }]} multiline value={bio} onChangeText={setBio} editable={editing} />
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Minhas participacoes</Text><Text style={styles.seeAll}>Ver historico</Text></View>
    {user.completedEvents.map((event) => <View key={event.id} style={styles.historyCard}><View style={styles.historyIcon}><Text style={styles.historyIconText}>{event.category === 'Descarte' ? 'D' : 'R'}</Text></View><View style={styles.historyCopy}><Text style={styles.historyTitle}>{event.title}</Text><Text style={styles.historyDate}>{event.date}  |  {event.hours}h complementares</Text></View><Text style={styles.historyPoints}>+{event.points}</Text></View>)}
    <View style={styles.proofHeader}><View><Text style={styles.sectionTitle}>Comprovar participacao</Text><Text style={styles.proofSub}>Envie uma foto do evento para validar suas horas.</Text></View><Text style={styles.proofStatus}>{proof ? 'ENVIADA' : 'PENDENTE'}</Text></View><TouchableOpacity style={styles.proofButton} onPress={chooseProof}><Text style={styles.proofPlus}>+</Text><Text style={styles.proofButtonText}>{proof ? 'Trocar foto do comprovante' : 'Adicionar foto do evento'}</Text></TouchableOpacity>{proof && <Image source={{ uri: proof }} style={styles.proofImage} />}
  </ScrollView>;
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#F5F6F1' }, emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 34 }, emptyIcon: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#E3EFE0', alignItems: 'center', justifyContent: 'center', marginBottom: 22 }, emptyIconText: { color: '#1B653E', fontSize: 32, fontWeight: '800' }, emptyTitle: { color: '#173A2A', fontSize: 23, fontWeight: '800', textAlign: 'center', marginTop: 10 }, emptyText: { color: '#6F7D72', fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 10 }, emptyHint: { color: '#1B653E', fontSize: 12, fontWeight: '800', textAlign: 'center', marginTop: 22 }, avatarPlaceholder: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#DDEBDA', alignItems: 'center', justifyContent: 'center' }, avatarPlaceholderText: { color: '#1B653E', fontSize: 34, fontWeight: '800' }, content: { padding: 22, paddingTop: 55, paddingBottom: 36 }, headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }, kicker: { color: '#6F7D72', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 }, title: { color: '#173A2A', fontSize: 29, fontWeight: '800', marginTop: 7 }, save: { color: '#1B653E', fontWeight: '800', fontSize: 13 }, profileHero: { alignItems: 'center', marginTop: 25 }, avatar: { width: 88, height: 88, borderRadius: 44 }, avatarButton: { backgroundColor: '#E3EFE0', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, marginTop: -7 }, avatarButtonText: { color: '#1B653E', fontSize: 10, fontWeight: '800' }, name: { color: '#173A2A', fontSize: 20, fontWeight: '800', marginTop: 10 }, member: { color: '#8B9890', fontSize: 11, marginTop: 3 }, stats: { backgroundColor: '#1B653E', borderRadius: 16, paddingVertical: 17, marginTop: 22, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }, statNumber: { color: '#FFF', fontSize: 21, fontWeight: '800', textAlign: 'center' }, statLabel: { color: '#B7D7B7', fontSize: 9, fontWeight: '700', marginTop: 3, textAlign: 'center', letterSpacing: 1 }, statLine: { width: 1, height: 28, backgroundColor: '#55906A' }, sectionTitle: { color: '#173A2A', fontSize: 18, fontWeight: '800', marginTop: 26, marginBottom: 11 }, bioInput: { minHeight: 84, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E3E8E2', padding: 13, color: '#405047', fontSize: 13, textAlignVertical: 'top' }, sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, seeAll: { color: '#1B653E', fontSize: 11, fontWeight: '800', marginTop: 17 }, historyCard: { backgroundColor: '#FFF', borderRadius: 13, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 9, borderWidth: 1, borderColor: '#E6EAE4' }, historyIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#E3EFE0', alignItems: 'center', justifyContent: 'center' }, historyIconText: { color: '#1B653E', fontWeight: '800', fontSize: 17 }, historyCopy: { flex: 1, marginLeft: 11 }, historyTitle: { color: '#173A2A', fontWeight: '700', fontSize: 13 }, historyDate: { color: '#8B9890', fontSize: 10, marginTop: 4 }, historyPoints: { color: '#1B653E', fontWeight: '800', fontSize: 15 }, proofHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }, proofSub: { color: '#8B9890', fontSize: 11, marginBottom: 11, maxWidth: 230 }, proofStatus: { color: '#C56A35', fontSize: 9, fontWeight: '800', letterSpacing: 1 }, proofButton: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#A6B9A6', borderRadius: 12, padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }, proofPlus: { color: '#1B653E', fontSize: 21, marginRight: 8 }, proofButtonText: { color: '#1B653E', fontWeight: '700', fontSize: 12 }, proofImage: { width: '100%', height: 130, borderRadius: 12, marginTop: 10 },
});
