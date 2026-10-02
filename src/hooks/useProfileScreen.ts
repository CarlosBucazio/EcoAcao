import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AuthenticatedUser, EventItem } from '../types/navigation';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { formatDate } from '../lib/date';

export type ProfileForm = {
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

type ParticipationRow = {
  id: string;
  checkin_code: string | null;
  events: { id: string; title: string; description?: string; date: string; category: string; image_url: string | null; location: string; hours: number; points: number } | null;
};

export function useProfileScreen(user: AuthenticatedUser | null, onUserUpdate: (user: AuthenticatedUser) => void, onSignOut: () => void) {
  const [form, setForm] = useState(() => getProfileForm(user));
  const [avatar, setAvatar] = useState<string | null>(user?.avatarUrl ?? null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [participations, setParticipations] = useState<EventItem[]>([]);
  const { name, birthDate, cep, street, neighborhood, city, email, bio, instagram } = form;

  const updateField = (field: keyof ProfileForm) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  useEffect(() => {
    setForm(getProfileForm(user));
    setAvatar(user?.avatarUrl ?? null);
  }, [user]);

  useEffect(() => { loadParticipations(); }, [user]);

  const loadParticipations = async () => {
    if (!user || !hasSupabaseConfig) {
      setParticipations([]);
      return;
    }
    const { data } = await supabase
      .from('participations')
      .select('id, checkin_code, events(id, title, description, date, category, image_url, location, hours, points)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    const rows = (data ?? []) as unknown as ParticipationRow[];
    setParticipations(rows.filter((row) => row.events).map((row) => ({
      id: row.events!.id,
      title: row.events!.title,
      description: row.events!.description,
      date: formatDate(row.events!.date),
      category: row.events!.category,
      image: row.events!.image_url ?? '',
      location: row.events!.location,
      hours: row.events!.hours,
      points: row.events!.points,
      isRemote: true,
      checkinCode: row.checkin_code ?? undefined,
    })));
  };

  const refresh = async () => {
    setRefreshing(true);
    if (user && hasSupabaseConfig) {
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
      await loadParticipations();
    }
    setRefreshing(false);
  };

  const saveProfile = async () => {
    if (!user) return;
    if (!hasSupabaseConfig) {
      Alert.alert('Modo local', 'As alterações de perfil ficam em memória até que o Supabase seja configurado.');
      setEditing(false);
      return;
    }
    const updatedUser = {
      name: name.trim(),
      birthDate: toIsoDate(birthDate),
      cep: cep.trim(),
      street: street.trim(),
      neighborhood: neighborhood.trim(),
      city: city.trim(),
      bio: bio.trim(),
      email: email.trim(),
      instagram: normalizeInstagram(instagram),
    };
    const emailChanged = updatedUser.email !== user.email;
    const emailResult = emailChanged ? await supabase.auth.updateUser({ email: updatedUser.email }) : { error: null };
    const { error } = await supabase.from('profiles').update({
      name: updatedUser.name,
      birth_date: updatedUser.birthDate,
      cep: updatedUser.cep,
      street: updatedUser.street,
      neighborhood: updatedUser.neighborhood,
      city: updatedUser.city,
      bio: updatedUser.bio,
      instagram: updatedUser.instagram,
      updated_at: new Date().toISOString(),
    }).eq('id', user.id);
    const saveError = emailResult.error ?? error;
    if (!saveError) {
      setEditing(false);
      onUserUpdate({ ...user, ...updatedUser });
    }
    Alert.alert(saveError ? 'Não foi possível salvar' : 'Perfil salvo', saveError?.message ?? (emailChanged ? 'Suas informações foram atualizadas. Confirme o novo e-mail para concluir.' : 'Suas informações foram atualizadas.'));
  };

  const chooseAvatar = async () => {
    if (!user) return;
    if (!hasSupabaseConfig) {
      Alert.alert('Modo local', 'O upload de avatar exige a configuração do Supabase.');
      return;
    }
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
    } catch (error) {
      Alert.alert('Não foi possível salvar a foto', error instanceof Error ? error.message : 'Tente novamente.');
    }
  };

  const signOut = async () => {
    if (!hasSupabaseConfig) {
      onSignOut();
      return;
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert('Não foi possível sair', error.message);
      return;
    }
    setMenuVisible(false);
    onSignOut();
  };

  return {
    form,
    updateField,
    avatar,
    chooseAvatar,
    menuVisible,
    setMenuVisible,
    settingsVisible,
    setSettingsVisible,
    editing,
    setEditing,
    refreshing,
    refresh,
    participations,
    saveProfile,
    signOut,
  };
}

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
