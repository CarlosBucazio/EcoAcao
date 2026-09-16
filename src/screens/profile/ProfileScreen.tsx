import React, { useEffect, useState } from 'react';
import { Alert, Image, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AuthenticatedUser } from '../../types/navigation';
import { supabase } from '../../lib/supabase';
import { useAppSettings } from '../../context/AppSettingsContext';
import { SettingsModal } from '../settings/SettingsModal';

export function ProfileScreen({ user, onSignOut, onUserUpdate }: { user: AuthenticatedUser | null; onSignOut: () => void; onUserUpdate: (user: AuthenticatedUser) => void }) {
  const { colors, fontScale, t } = useAppSettings();
  const [name, setName] = useState(user?.name ?? '');
  const [birthDate, setBirthDate] = useState(user?.birthDate ?? '');
  const [cep, setCep] = useState(user?.cep ?? '');
  const [street, setStreet] = useState(user?.street ?? '');
  const [neighborhood, setNeighborhood] = useState(user?.neighborhood ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [instagram, setInstagram] = useState(user?.instagram ?? '');
  const [avatar, setAvatar] = useState<string | null>(user?.avatarUrl ?? null);
  const [proof, setProof] = useState<string | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setBirthDate(user.birthDate ?? '');
      setCep(user.cep ?? '');
      setStreet(user.street ?? '');
      setNeighborhood(user.neighborhood ?? '');
      setCity(user.city ?? '');
      setEmail(user.email ?? '');
      setBio(user.bio ?? '');
      setAvatar(user.avatarUrl ?? null);
      setInstagram(user.instagram ?? '');
    }
  }, [user]);

  const refresh = async () => {
    setRefreshing(true);
    if (user) {
      const { data } = await supabase.from('profiles').select('name, birth_date, cep, street, neighborhood, city, bio, total_points, avatar_url, instagram').eq('id', user.id).single();
      if (data) { setName(data.name ?? ''); setBirthDate(data.birth_date ?? ''); setCep(data.cep ?? ''); setStreet(data.street ?? ''); setNeighborhood(data.neighborhood ?? ''); setCity(data.city ?? ''); setBio(data.bio ?? ''); setAvatar(data.avatar_url ?? null); setInstagram(data.instagram ?? ''); }
    }
    setRefreshing(false);
  };

  const chooseProof = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert('Permissão necessária', 'Autorize o acesso às fotos para enviar um comprovante.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled) { setProof(result.assets[0].uri); Alert.alert('Comprovante enviado', 'A organização vai analisar sua participação.'); }
  };

  const saveProfile = async () => {
    if (!user) return;
    const normalizedInstagram = normalizeInstagram(instagram);
    const emailChanged = email.trim() !== user.email;
    const emailResult = emailChanged ? await supabase.auth.updateUser({ email: email.trim() }) : { error: null };
    const { error } = await supabase.from('profiles').update({ name: name.trim(), birth_date: toIsoDate(birthDate), cep: cep.trim(), street: street.trim(), neighborhood: neighborhood.trim(), city: city.trim(), bio: bio.trim(), instagram: normalizedInstagram, updated_at: new Date().toISOString() }).eq('id', user.id);
    const saveError = emailResult.error ?? error;
    if (!saveError) {
      setEditing(false);
      onUserUpdate({ ...user, name: name.trim(), birthDate: toIsoDate(birthDate), cep: cep.trim(), street: street.trim(), neighborhood: neighborhood.trim(), city: city.trim(), bio: bio.trim(), email: email.trim(), instagram: normalizedInstagram });
    }
    Alert.alert(saveError ? 'Não foi possível salvar' : 'Perfil salvo', saveError?.message ?? (emailChanged ? 'Suas informações foram atualizadas. Confirme o novo e-mail para concluir.' : 'Suas informações foram atualizadas.'));
  };

  const chooseAvatar = async () => {
    if (!user) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (result.canceled) return;
    const asset = result.assets[0];
    try {
      const file = await fetch(asset.uri).then((response) => response.blob());
      const path = `${user.id}/avatar.jpg`;
      const upload = await supabase.storage.from('profile-images').upload(path, file, { contentType: asset.mimeType ?? 'image/jpeg', upsert: true });
      if (upload.error) throw upload.error;
      const publicUrl = `${supabase.storage.from('profile-images').getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
      const { error } = await supabase.from('profiles').update({ avatar_url: publicUrl, updated_at: new Date().toISOString() }).eq('id', user.id);
      if (error) throw error;
      setAvatar(publicUrl);
      onUserUpdate({ ...user, avatarUrl: publicUrl });
      Alert.alert('Foto salva', 'Sua foto de perfil foi atualizada.');
    } catch (error) { Alert.alert('Não foi possível salvar a foto', error instanceof Error ? error.message : 'Tente novamente.'); }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) { Alert.alert('Não foi possível sair', error.message); return; }
    setMenuVisible(false);
    onSignOut();
  };

  if (!user) return <View style={[styles.container, { backgroundColor: colors.background }]}><View style={styles.emptyState}><View style={[styles.emptyIcon, { backgroundColor: colors.primarySoft }]}><Text style={[styles.emptyIconText, { color: colors.primary }]}>o</Text></View><Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>SUA JORNADA</Text><Text style={[styles.emptyTitle, { color: colors.text, fontSize: 23 * fontScale }]}>Seu perfil ainda está vazio</Text><Text style={[styles.emptyText, { color: colors.muted, fontSize: 14 * fontScale }]}>Crie uma conta para guardar sua bio, acompanhar seus pontos e registrar suas horas complementares.</Text><Text style={[styles.emptyHint, { color: colors.primary, fontSize: 12 * fontScale }]}>Acesse a aba Conta para começar.</Text></View></View>;

  return <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}>
    <View style={styles.headerRow}><View><Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>MINHA JORNADA</Text><Text style={[styles.title, { color: colors.text, fontSize: 29 * fontScale }]}>Meu perfil</Text></View><TouchableOpacity style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel="Abrir configurações do perfil" onPress={() => setMenuVisible((current) => !current)}><Text style={{ color: colors.primary, fontSize: 22 }}>☰</Text></TouchableOpacity></View>
    {menuVisible && <View style={{ position: 'absolute', right: 22, top: 105, zIndex: 5, backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 5, width: 210, shadowColor: colors.text, shadowOpacity: 0.15, shadowRadius: 8, elevation: 5 }}><TouchableOpacity style={{ paddingHorizontal: 16, paddingVertical: 13 }} onPress={() => { setEditing(true); setMenuVisible(false); }}><Text style={{ color: colors.text, fontSize: 13 * fontScale, fontWeight: '700' }}>Editar perfil</Text></TouchableOpacity><TouchableOpacity style={{ paddingHorizontal: 16, paddingVertical: 13 }} onPress={() => { setSettingsVisible(true); setMenuVisible(false); }}><Text style={{ color: colors.text, fontSize: 13 * fontScale, fontWeight: '700' }}>{t('settings')}</Text></TouchableOpacity><TouchableOpacity style={{ paddingHorizontal: 16, paddingVertical: 13 }} onPress={signOut}><Text style={{ color: colors.danger, fontSize: 13 * fontScale, fontWeight: '700' }}>{t('logout')}</Text></TouchableOpacity></View>}
    <View style={styles.profileHero}>{avatar ? <Image source={{ uri: avatar }} style={styles.avatar} /> : <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primarySoft }]}><Text style={[styles.avatarPlaceholderText, { color: colors.primary }]}>{user.name.charAt(0).toUpperCase()}</Text></View>}<TouchableOpacity style={[styles.avatarButton, { backgroundColor: colors.primarySoft }]} onPress={chooseAvatar}><Text style={[styles.avatarButtonText, { color: colors.primary }]}>Editar foto</Text></TouchableOpacity><Text style={[styles.name, { color: colors.text, fontSize: 20 * fontScale }]}>{user.name}</Text><Text style={[styles.member, { color: colors.muted, fontSize: 11 * fontScale }]}>{user.email}</Text>{instagram ? <TouchableOpacity style={[styles.instagramLink, { backgroundColor: colors.primarySoft }]} onPress={() => Linking.openURL(`https://instagram.com/${instagram.replace('@', '')}`)}><Text style={[styles.instagramText, { color: colors.primary }]}>{instagram}</Text></TouchableOpacity> : null}</View>
    <View style={styles.stats}><View><Text style={styles.statNumber}>{user.totalPoints}</Text><Text style={styles.statLabel}>PONTOS</Text></View><View style={styles.statLine} /><View><Text style={styles.statNumber}>{user.completedEvents.length}</Text><Text style={styles.statLabel}>AÇÕES</Text></View><View style={styles.statLine} /><View><Text style={styles.statNumber}>0h</Text><Text style={styles.statLabel}>HORAS</Text></View></View>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Sobre mim</Text>{editing && <TouchableOpacity onPress={saveProfile}><Text style={[styles.save, { color: colors.primary, fontSize: 13 * fontScale }]}>{t('save')}</Text></TouchableOpacity>}</View><TextInput style={[styles.bioInput, { backgroundColor: editing ? colors.surface : colors.input, color: colors.text, fontSize: 13 * fontScale, borderColor: colors.border }]} multiline value={bio} onChangeText={setBio} editable={editing} />
    {editing && <View><Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Dados da conta</Text><TextInput style={[styles.accountInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontSize: 13 * fontScale }]} value={name} onChangeText={setName} placeholder="Nome completo" placeholderTextColor={colors.muted} /><TextInput style={[styles.accountInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontSize: 13 * fontScale }]} value={email} onChangeText={setEmail} placeholder="E-mail" placeholderTextColor={colors.muted} keyboardType="email-address" autoCapitalize="none" /><TextInput style={[styles.accountInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontSize: 13 * fontScale }]} value={birthDate} onChangeText={setBirthDate} placeholder="Data de nascimento" placeholderTextColor={colors.muted} /><TextInput style={[styles.accountInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontSize: 13 * fontScale }]} value={cep} onChangeText={setCep} placeholder="CEP" placeholderTextColor={colors.muted} keyboardType="numeric" /><TextInput style={[styles.accountInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontSize: 13 * fontScale }]} value={street} onChangeText={setStreet} placeholder="Rua" placeholderTextColor={colors.muted} /><View style={{ flexDirection: 'row', gap: 10 }}><TextInput style={[styles.accountInput, styles.accountHalf, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontSize: 13 * fontScale }]} value={neighborhood} onChangeText={setNeighborhood} placeholder="Bairro" placeholderTextColor={colors.muted} /><TextInput style={[styles.accountInput, styles.accountHalf, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, fontSize: 13 * fontScale }]} value={city} onChangeText={setCity} placeholder="Cidade" placeholderTextColor={colors.muted} /></View></View>}
    <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Instagram</Text></View><TextInput style={[styles.bioInput, { backgroundColor: editing ? colors.surface : colors.input, color: colors.text, fontSize: 13 * fontScale, borderColor: colors.border }]} value={instagram} onChangeText={setInstagram} editable={editing} placeholder="@seuusuario" placeholderTextColor={colors.muted} autoCapitalize="none" />
    <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Minhas participações</Text><Text style={[styles.seeAll, { color: colors.primary, fontSize: 11 * fontScale }]}>Ver histórico</Text></View>
    {user.completedEvents.map((event) => <View key={event.id} style={styles.historyCard}><View style={styles.historyIcon}><Text style={styles.historyIconText}>{event.category === 'Descarte' ? 'D' : 'R'}</Text></View><View style={styles.historyCopy}><Text style={styles.historyTitle}>{event.title}</Text><Text style={styles.historyDate}>{event.date}  |  {event.hours}h complementares</Text></View><Text style={styles.historyPoints}>+{event.points}</Text></View>)}
    <View style={styles.proofHeader}><View><Text style={styles.sectionTitle}>Comprovar participação</Text><Text style={styles.proofSub}>Envie uma foto do evento para validar suas horas.</Text></View><Text style={styles.proofStatus}>{proof ? 'ENVIADA' : 'PENDENTE'}</Text></View><TouchableOpacity style={styles.proofButton} onPress={chooseProof}><Text style={styles.proofPlus}>+</Text><Text style={styles.proofButtonText}>{proof ? 'Trocar foto do comprovante' : 'Adicionar foto do evento'}</Text></TouchableOpacity>{proof && <Image source={{ uri: proof }} style={styles.proofImage} />}
    <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
  </ScrollView>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6F1' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 34 },
  emptyIcon: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#E3EFE0', alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  emptyIconText: { color: '#1B653E', fontSize: 32, fontWeight: '800' },
  emptyTitle: { color: '#173A2A', fontSize: 23, fontWeight: '800', textAlign: 'center', marginTop: 10 },
  emptyText: { color: '#6F7D72', fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 10 },
  emptyHint: { color: '#1B653E', fontSize: 12, fontWeight: '800', textAlign: 'center', marginTop: 22 },
  avatarPlaceholder: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#DDEBDA', alignItems: 'center', justifyContent: 'center' },
  avatarPlaceholderText: { color: '#1B653E', fontSize: 34, fontWeight: '800' },
  content: { padding: 22, paddingTop: 55, paddingBottom: 36 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  kicker: { color: '#6F7D72', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#173A2A', fontSize: 29, fontWeight: '800', marginTop: 7 },
  save: { color: '#1B653E', fontWeight: '800', fontSize: 13 },
  profileHero: { alignItems: 'center', marginTop: 25 },
  avatar: { width: 88, height: 88, borderRadius: 44 },
  avatarButton: { backgroundColor: '#E3EFE0', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, marginTop: -7 },
  avatarButtonText: { color: '#1B653E', fontSize: 10, fontWeight: '800' },
  name: { color: '#173A2A', fontSize: 20, fontWeight: '800', marginTop: 10 },
  member: { color: '#8B9890', fontSize: 11, marginTop: 3 },
  instagramLink: { marginTop: 8, backgroundColor: '#E3EFE0', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  instagramText: { color: '#1B653E', fontWeight: '700', fontSize: 12 },
  stats: { backgroundColor: '#1B653E', borderRadius: 16, paddingVertical: 17, marginTop: 22, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  statNumber: { color: '#FFF', fontSize: 21, fontWeight: '800', textAlign: 'center' },
  statLabel: { color: '#B7D7B7', fontSize: 9, fontWeight: '700', marginTop: 3, textAlign: 'center', letterSpacing: 1 },
  statLine: { width: 1, height: 28, backgroundColor: '#55906A' },
  sectionTitle: { color: '#173A2A', fontSize: 18, fontWeight: '800', marginTop: 26, marginBottom: 11 },
  bioInput: { minHeight: 84, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E3E8E2', padding: 13, color: '#405047', fontSize: 13, textAlignVertical: 'top' },
  accountInput: { height: 48, borderRadius: 11, borderWidth: 1, paddingHorizontal: 13, marginBottom: 10 },
  accountHalf: { flex: 1 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seeAll: { color: '#1B653E', fontSize: 11, fontWeight: '800', marginTop: 17 },
  historyCard: { backgroundColor: '#FFF', borderRadius: 13, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 9, borderWidth: 1, borderColor: '#E6EAE4' },
  historyIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#E3EFE0', alignItems: 'center', justifyContent: 'center' },
  historyIconText: { color: '#1B653E', fontWeight: '800', fontSize: 17 },
  historyCopy: { flex: 1, marginLeft: 11 },
  historyTitle: { color: '#173A2A', fontWeight: '700', fontSize: 13 },
  historyDate: { color: '#8B9890', fontSize: 10, marginTop: 4 },
  historyPoints: { color: '#1B653E', fontWeight: '800', fontSize: 15 },
  proofHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  proofSub: { color: '#8B9890', fontSize: 11, marginBottom: 11, maxWidth: 230 },
  proofStatus: { color: '#C56A35', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  proofButton: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#A6B9A6', borderRadius: 12, padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  proofPlus: { color: '#1B653E', fontSize: 21, marginRight: 8 },
  proofButtonText: { color: '#1B653E', fontWeight: '700', fontSize: 12 },
  proofImage: { width: '100%', height: 130, borderRadius: 12, marginTop: 10 },
});

function normalizeInstagram(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

function toIsoDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return value.trim();
  const digits = value.replace(/\D/g, '');
  if (digits.length === 8) return `${digits.slice(4)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`;
  return value;
}
;
