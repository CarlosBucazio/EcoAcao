import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthenticatedUser, MapPlace } from '../../types/navigation';
import { supabase } from '../../lib/supabase';
import { loadExternalPlaces } from '../../lib/externalPlaces';
import { useAppSettings } from '../../context/AppSettingsContext';
import { MARKER_COLORS, RIO_DE_JANEIRO_REGION } from '../../components/map/mapConstants';
import { MapLegend } from '../../components/map/MapLegend';
import { PlaceDetailCard } from '../../components/map/PlaceDetailCard';
import { EventFormModal } from '../../components/map/EventFormModal';
import { CreatorProfileModal } from '../../components/map/CreatorProfileModal';

const initialRegion: Region = RIO_DE_JANEIRO_REGION;
const markerColors = MARKER_COLORS;

export default function MapScreen({ user }: { user: AuthenticatedUser | null }) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale } = useAppSettings();
  const [places, setPlaces] = useState<MapPlace[]>([]);
  const [selected, setSelected] = useState<MapPlace | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cep, setCep] = useState('');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [hours, setHours] = useState('');
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [creatorName, setCreatorName] = useState('');
  const [followingCreator, setFollowingCreator] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);

  useEffect(() => { loadEvents(); }, [user]);

  const loadEvents = async () => {
    const { data } = await supabase.from('events').select('id, title, description, latitude, longitude, image_url, created_by').gt('event_end_at', new Date().toISOString());
    const remotePlaces: MapPlace[] = (data ?? []).map((event) => ({ id: event.id, title: event.title, description: event.description, latitude: event.latitude, longitude: event.longitude, type: 'event', createdBy: event.created_by, imageUrl: event.image_url ?? undefined, isRemote: true }));
    const externalPlaces = await loadExternalPlaces(initialRegion.latitude, initialRegion.longitude);
    setPlaces([...externalPlaces, ...remotePlaces]);
  };

  const refresh = async () => {
    setRefreshing(true);
    if (user) await loadEvents();
    setRefreshing(false);
  };

  const lookupCep = async () => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const address = await response.json();
      if (address.erro) throw new Error('CEP não encontrado.');
      const text = [address.logradouro, address.bairro, address.localidade, address.uf].filter(Boolean).join(', ');
      setLocation(text);
      const geocode = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(text)}`, { headers: { 'User-Agent': 'EcoAcao/1.0' } });
      const results = await geocode.json();
      if (!results[0]) throw new Error('Não foi possível localizar este CEP no mapa.');
      setLatitude(Number(results[0].lat));
      setLongitude(Number(results[0].lon));
    } catch (error) {
      Alert.alert('Local não encontrado', error instanceof Error ? error.message : 'Confira o CEP.');
      setLatitude(null); setLongitude(null);
    }
  };

  const chooseImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const addEvent = async () => {
    if (!user) { Alert.alert('Entre na sua conta', 'Faça login para cadastrar um evento.'); return; }
    const duration = Number(hours.replace(',', '.'));
    if (!title.trim() || !description.trim() || !image || !location || latitude === null || longitude === null || !duration || duration <= 0) {
      Alert.alert('Preencha o evento', 'Informe nome, descrição, foto, CEP, local e horas de duração.'); return;
    }
    setSaving(true);
    try {
      const file = await fetch(image.uri).then((response) => response.blob());
      const path = `${user.id}/${Date.now()}-${image.fileName ?? 'evento.jpg'}`;
      const upload = await supabase.storage.from('event-images').upload(path, file, { contentType: image.mimeType ?? 'image/jpeg', upsert: false });
      if (upload.error) throw upload.error;
      const imageUrl = supabase.storage.from('event-images').getPublicUrl(path).data.publicUrl;
      const end = new Date(Date.now() + duration * 60 * 60 * 1000).toISOString();
      const { error } = await supabase.from('events').insert({ created_by: user.id, title: title.trim(), description: description.trim(), date: new Date().toISOString().slice(0, 10), event_end_at: end, category: 'Reflorestamento', image_url: imageUrl, location, latitude, longitude, points: 0, hours: duration });
      if (error) throw error;
      await loadEvents();
      closeModal();
      Alert.alert('Evento criado', 'Ele já está salvo e aparece no mapa.');
    } catch (error) {
      Alert.alert('Não foi possível criar', error instanceof Error ? error.message : 'Tente novamente.');
    } finally { setSaving(false); }
  };

  const deleteEvent = async () => {
    if (!selected?.isRemote || !user || selected.createdBy !== user.id) return;
    const { error } = await supabase.from('events').delete().eq('id', selected.id).eq('created_by', user.id);
    if (error) { Alert.alert('Não foi possível excluir', error.message); return; }
    setPlaces((current) => current.filter((place) => place.id !== selected.id));
    setSelected(null);
    Alert.alert('Evento excluído', 'O evento foi removido do mapa.');
  };

  const viewCreator = async () => {
    if (!selected?.createdBy || !user) return;
    const [{ data: profile }, { data: follow }] = await Promise.all([
      supabase.from('profiles').select('name, bio').eq('id', selected.createdBy).single(),
      supabase.from('follows').select('follower_id').eq('follower_id', user.id).eq('following_id', selected.createdBy).maybeSingle(),
    ]);
    setCreatorName(profile?.name ?? 'Perfil do criador');
    setFollowingCreator(Boolean(follow));
    setProfileVisible(true);
  };

  const toggleFollow = async () => {
    if (!selected?.createdBy || !user) return;
    if (followingCreator) await supabase.from('follows').delete().eq('follower_id', user.id).eq('following_id', selected.createdBy);
    else await supabase.from('follows').insert({ follower_id: user.id, following_id: selected.createdBy });
    setFollowingCreator((current) => !current);
  };

  const closeModal = () => { setModalVisible(false); setTitle(''); setDescription(''); setCep(''); setLocation(''); setLatitude(null); setLongitude(null); setHours(''); setImage(null); };

  return <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={{ flexGrow: 1, paddingBottom: 88 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}>
    <View style={styles.header}><Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>EXPLORAR</Text><Text style={[styles.title, { color: colors.text, fontSize: 29 * fontScale }]}>Mapa de impacto</Text><Text style={[styles.subtitle, { color: colors.muted, fontSize: 13 * fontScale }]}>Encontre ações e eventos perto de você.</Text></View>
    <MapView style={{ height: 420 }} initialRegion={initialRegion} showsUserLocation>{places.map((place) => <Marker key={place.id} coordinate={{ latitude: place.latitude, longitude: place.longitude }} pinColor={markerColors[place.type]} title={place.title} description={place.description} onPress={() => setSelected(place)} />)}</MapView>
    <MapLegend style={styles.legend} />
    <View style={[styles.bottomPanel, { marginBottom: insets.bottom + 88, backgroundColor: colors.surface }]}><View><Text style={[styles.panelTitle, { color: colors.text }]}>{places.length} pontos mapeados</Text><Text style={[styles.panelSub, { color: colors.muted }]}>Atualizado agora</Text></View><TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={() => setModalVisible(true)}><Text style={styles.addButtonText}>+ Cadastrar evento</Text></TouchableOpacity></View>
    {selected && (
      <PlaceDetailCard
        place={selected}
        isOwner={selected.createdBy === user?.id}
        canViewCreator={Boolean(selected.createdBy && selected.createdBy !== user?.id)}
        onViewCreator={viewCreator}
        onDelete={deleteEvent}
        onClose={() => setSelected(null)}
        style={{ bottom: insets.bottom + 100 }}
      />
    )}
    <CreatorProfileModal visible={profileVisible} creatorName={creatorName} following={followingCreator} onToggleFollow={toggleFollow} onClose={() => setProfileVisible(false)} />
    <EventFormModal
      visible={modalVisible}
      colors={colors}
      title={title}
      onChangeTitle={setTitle}
      description={description}
      onChangeDescription={setDescription}
      cep={cep}
      onChangeCep={setCep}
      onCepBlur={lookupCep}
      location={location}
      onChangeLocation={setLocation}
      hours={hours}
      onChangeHours={setHours}
      imageUri={image?.uri ?? null}
      onChooseImage={chooseImage}
      saving={saving}
      onSave={addEvent}
      onClose={closeModal}
    />
  </ScrollView>;
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#F5F6F1' }, header: { paddingHorizontal: 22, paddingTop: 55, paddingBottom: 18 }, kicker: { color: '#6F7D72', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 }, title: { color: '#173A2A', fontSize: 29, fontWeight: '800', marginTop: 7 }, subtitle: { color: '#6F7D72', fontSize: 13, marginTop: 5 }, legend: { position: 'absolute', top: 185, left: 18, backgroundColor: '#FFF', borderRadius: 12, padding: 10, shadowColor: '#173A2A', shadowOpacity: 0.12, shadowRadius: 8, elevation: 3 }, bottomPanel: { backgroundColor: '#FFF', padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, panelTitle: { color: '#173A2A', fontWeight: '800', fontSize: 15 }, panelSub: { color: '#8B9890', fontSize: 11, marginTop: 3 }, addButton: { backgroundColor: '#1B653E', borderRadius: 10, paddingHorizontal: 13, paddingVertical: 11 }, addButtonText: { color: '#FFF', fontSize: 12, fontWeight: '800' } });
