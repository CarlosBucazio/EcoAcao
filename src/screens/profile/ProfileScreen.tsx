import React, { useEffect, useState } from 'react';
import { Alert, Image, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AuthenticatedUser } from '../../types/navigation';
import { supabase } from '../../lib/supabase';
import { useAppSettings } from '../../context/AppSettingsContext';
import { SettingsModal } from '../settings/SettingsModal';
import { ProfileMenu } from '../../components/profile/ProfileMenu';
import { ProfileStats } from '../../components/profile/ProfileStats';
import { HistoryCard } from '../../components/profile/HistoryCard';
import { EmptyProfileState } from '../../components/profile/EmptyProfileState';
import { AccountFieldsForm } from '../../components/profile/AccountFieldsForm';

export function ProfileScreen({ user, onSignOut, onUserUpdate }: { user: AuthenticatedUser | null; onSignOut: () => void; onUserUpdate: (user: AuthenticatedUser) => void }) {
  const { colors, fontScale, t } = useAppSettings();
  const [form, setForm] = useState(() => getProfileForm(user));
  const [avatar, setAvatar] = useState<string | null>(user?.avatarUrl ?? null);
  const [proof, setProof] = useState<string | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { name, birthDate, cep, street, neighborhood, city, email, bio, instagram } = form;
  const updateField = (field: keyof ProfileForm) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  useEffect(() => {
    setForm(getProfileForm(user));
    setAvatar(user?.avatarUrl ?? null);
  }, [user]);

  const refresh = async () => {
    setRefreshing(true);
    if (user) {
      const { data } = await supabase.from('profiles').select('name, birth_date, cep, street, neighborhood, city, bio, total_points, avatar_url, instagram').eq('id', user.id).single();
      if (data) {
        setForm((current) => ({
          ...current,
          name: data.name ?? '',
          birthDate: data.birth_date ?? '',
          cep: data.cep ?? '',
          street: data.street ?? '',
          neighborhood: data.neighborhood ?? '',
          city: data.city ?? '',
          bio: data.bio ?? '',
          instagram: data.instagram ?? '',
        }));
        setAvatar(data.avatar_url ?? null);
      }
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

  if (!user) return <EmptyProfileState colors={colors} fontScale={fontScale} />;

  return <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}>
    <View style={styles.headerRow}><View><Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>MINHA JORNADA</Text><Text style={[styles.title, { color: colors.text, fontSize: 29 * fontScale }]}>Meu perfil</Text></View><TouchableOpacity style={styles.menuButton} accessibilityRole="button" accessibilityLabel="Abrir configurações do perfil" onPress={() => setMenuVisible((current) => !current)}><Text style={[styles.menuButtonIcon, { color: colors.primary }]}>☰</Text></TouchableOpacity></View>
    <ProfileMenu
      visible={menuVisible}
      colors={colors}
      fontScale={fontScale}
      editLabel="Editar perfil"
      settingsLabel={t('settings')}
      logoutLabel={t('logout')}
      onEdit={() => { setEditing(true); setMenuVisible(false); }}
      onOpenSettings={() => { setSettingsVisible(true); setMenuVisible(false); }}
      onSignOut={signOut}
    />
    <View style={styles.profileHero}>{avatar ? <Image source={{ uri: avatar }} style={styles.avatar} /> : <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primarySoft }]}><Text style={[styles.avatarPlaceholderText, { color: colors.primary }]}>{user.name.charAt(0).toUpperCase()}</Text></View>}<TouchableOpacity style={[styles.avatarButton, { backgroundColor: colors.primarySoft }]} onPress={chooseAvatar}><Text style={[styles.avatarButtonText, { color: colors.primary }]}>Editar foto</Text></TouchableOpacity><Text style={[styles.name, { color: colors.text, fontSize: 20 * fontScale }]}>{user.name}</Text><Text style={[styles.member, { color: colors.muted, fontSize: 11 * fontScale }]}>{user.email}</Text>{instagram ? <TouchableOpacity style={[styles.instagramLink, { backgroundColor: colors.primarySoft }]} onPress={() => Linking.openURL(`https://instagram.com/${instagram.replace('@', '')}`)}><Text style={[styles.instagramText, { color: colors.primary }]}>{instagram}</Text></TouchableOpacity> : null}</View>
    <ProfileStats totalPoints={user.totalPoints} completedEventsCount={user.completedEvents.length} />
    <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Sobre mim</Text>{editing && <TouchableOpacity onPress={saveProfile}><Text style={[styles.save, { color: colors.primary, fontSize: 13 * fontScale }]}>{t('save')}</Text></TouchableOpacity>}</View>
    <TextInput style={[styles.bioInput, { backgroundColor: editing ? colors.surface : colors.input, color: colors.text, fontSize: 13 * fontScale, borderColor: colors.border }]} multiline value={bio} onChangeText={updateField('bio')} editable={editing} />
    {editing && (
      <AccountFieldsForm
        colors={colors}
        fontScale={fontScale}
        sectionTitleStyle={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}
        name={name} onChangeName={updateField('name')}
        email={email} onChangeEmail={updateField('email')}
        birthDate={birthDate} onChangeBirthDate={updateField('birthDate')}
        cep={cep} onChangeCep={updateField('cep')}
        street={street} onChangeStreet={updateField('street')}
        neighborhood={neighborhood} onChangeNeighborhood={updateField('neighborhood')}
        city={city} onChangeCity={updateField('city')}
      />
    )}
    <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Instagram</Text></View>
    <TextInput style={[styles.bioInput, { backgroundColor: editing ? colors.surface : colors.input, color: colors.text, fontSize: 13 * fontScale, borderColor: colors.border }]} value={instagram} onChangeText={updateField('instagram')} editable={editing} placeholder="@seuusuario" placeholderTextColor={colors.muted} autoCapitalize="none" />
    <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Minhas participações</Text><Text style={[styles.seeAll, { color: colors.primary, fontSize: 11 * fontScale }]}>Ver histórico</Text></View>
    {user.completedEvents.map((event) => <HistoryCard key={event.id} event={event} />)}
    <View style={styles.proofHeader}><View><Text style={styles.sectionTitle}>Comprovar participação</Text><Text style={styles.proofSub}>Envie uma foto do evento para validar suas horas.</Text></View><Text style={styles.proofStatus}>{proof ? 'ENVIADA' : 'PENDENTE'}</Text></View><TouchableOpacity style={styles.proofButton} onPress={chooseProof}><Text style={styles.proofPlus}>+</Text><Text style={styles.proofButtonText}>{proof ? 'Trocar foto do comprovante' : 'Adicionar foto do evento'}</Text></TouchableOpacity>{proof && <Image source={{ uri: proof }} style={styles.proofImage} />}
    <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
  </ScrollView>;
}

type ProfileForm = {
  name: string;
  birthDate: string;
  cep: string;
  street: string;
  neighborhood: string;
  city: string;
  email: string;
  bio: string;
  instagram: string;
};

function getProfileForm(user: AuthenticatedUser | null): ProfileForm {
  return {
    name: user?.name ?? '',
    birthDate: user?.birthDate ?? '',
    cep: user?.cep ?? '',
    street: user?.street ?? '',
    neighborhood: user?.neighborhood ?? '',
    city: user?.city ?? '',
    email: user?.email ?? '',
    bio: user?.bio ?? '',
    instagram: user?.instagram ?? '',
  };
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6F1' },
  avatarPlaceholder: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#DDEBDA', alignItems: 'center', justifyContent: 'center' },
  avatarPlaceholderText: { color: '#1B653E', fontSize: 34, fontWeight: '800' },
  content: { padding: 22, paddingTop: 55, paddingBottom: 36 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  menuButton: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuButtonIcon: { fontSize: 22 },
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
  sectionTitle: { color: '#173A2A', fontSize: 18, fontWeight: '800', marginTop: 26, marginBottom: 11 },
  bioInput: { minHeight: 84, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E3E8E2', padding: 13, color: '#405047', fontSize: 13, textAlignVertical: 'top' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seeAll: { color: '#1B653E', fontSize: 11, fontWeight: '800', marginTop: 17 },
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
