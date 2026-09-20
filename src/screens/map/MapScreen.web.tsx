import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { loadExternalPlaces } from '../../lib/externalPlaces';
import { supabase } from '../../lib/supabase';
import { useAppSettings } from '../../context/AppSettingsContext';
import { LocationType, MapPlace, AuthenticatedUser } from '../../types/navigation';
import { MARKER_COLORS, RIO_DE_JANEIRO_REGION } from '../../components/map/mapConstants';
import { MapLegend } from '../../components/map/MapLegend';
import { PlaceDetailCard } from '../../components/map/PlaceDetailCard';
import { EventFormModal } from '../../components/map/EventFormModal';

const RIO_LATITUDE = RIO_DE_JANEIRO_REGION.latitude;
const RIO_LONGITUDE = RIO_DE_JANEIRO_REGION.longitude;
const markerColors = MARKER_COLORS;

export default function MapScreen({ user }: { user: AuthenticatedUser | null }) {
  const { colors, fontScale } = useAppSettings();
  const [places, setPlaces] = useState<MapPlace[]>([]);
  const [selected, setSelected] = useState<MapPlace | null>(null);
  const [loadingPlaces, setLoadingPlaces] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [placesError, setPlacesError] = useState(false);
  const [activeType, setActiveType] = useState<LocationType | 'all'>('all');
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

  useEffect(() => { loadPlaces(); }, [user]);

  const loadPlaces = async () => {
    setLoadingPlaces(true);
    setPlacesError(false);
    try {
      const [{ data }, externalPlaces] = await Promise.all([
        supabase.from('events').select('id, title, description, latitude, longitude, image_url, created_by').gt('event_end_at', new Date().toISOString()),
        loadExternalPlaces(RIO_LATITUDE, RIO_LONGITUDE),
      ]);
      const events: MapPlace[] = (data ?? []).map((event) => ({ id: event.id, title: event.title, description: event.description, latitude: event.latitude, longitude: event.longitude, type: 'event', createdBy: event.created_by, imageUrl: event.image_url ?? undefined, isRemote: true }));
      setPlaces([...externalPlaces, ...events]);
    } catch {
      setPlacesError(true);
    } finally {
      setLoadingPlaces(false);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    await loadPlaces();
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
      const geocode = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(text)}`);
      const results = await geocode.json();
      if (!results[0]) throw new Error('Local não encontrado no mapa.');
      setLatitude(Number(results[0].lat));
      setLongitude(Number(results[0].lon));
    } catch (error) {
      Alert.alert('Local não encontrado', error instanceof Error ? error.message : 'Confira o CEP.');
      setLatitude(null);
      setLongitude(null);
    }
  };

  const chooseImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const addEvent = async () => {
    if (!user) { Alert.alert('Entre na sua conta', 'Faça login para cadastrar um evento.'); return; }
    const duration = Number(hours.replace(',', '.'));
    if (!title.trim() || !description.trim() || !image || !location || latitude === null || longitude === null || duration <= 0) {
      Alert.alert('Preencha o evento', 'Informe nome, descrição, foto, CEP, local e horas de duração.');
      return;
    }
    setSaving(true);
    try {
      const file = await fetch(image.uri).then((response) => response.blob());
      const path = `${user.id}/${Date.now()}-${image.fileName ?? 'evento.jpg'}`;
      const upload = await supabase.storage.from('event-images').upload(path, file, { contentType: image.mimeType ?? 'image/jpeg', upsert: false });
      if (upload.error) throw upload.error;
      const imageUrl = supabase.storage.from('event-images').getPublicUrl(path).data.publicUrl;
      const { error } = await supabase.from('events').insert({ created_by: user.id, title: title.trim(), description: description.trim(), date: new Date().toISOString().slice(0, 10), event_end_at: new Date(Date.now() + duration * 3600000).toISOString(), category: 'Reflorestamento', image_url: imageUrl, location, latitude, longitude, points: 0, hours: duration });
      if (error) throw error;
      closeModal();
      await loadPlaces();
      Alert.alert('Evento criado', 'Ele já está salvo e aparece no mapa.');
    } catch (error) {
      Alert.alert('Não foi possível criar', error instanceof Error ? error.message : 'Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const deleteEvent = async () => {
    if (!selected?.isRemote || !user || selected.createdBy !== user.id) return;
    const { error } = await supabase.from('events').delete().eq('id', selected.id).eq('created_by', user.id);
    if (error) { Alert.alert('Não foi possível excluir', error.message); return; }
    setPlaces((current) => current.filter((place) => place.id !== selected.id));
    setSelected(null);
  };

  const closeModal = () => { setModalVisible(false); setTitle(''); setDescription(''); setCep(''); setLocation(''); setLatitude(null); setLongitude(null); setHours(''); setImage(null); };
  const filteredPlaces = activeType === 'all' ? places : places.filter((place) => place.type === activeType);
  const visiblePlaces = filteredPlaces.slice(0, 80);

  return <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}>
    <View style={styles.header}><Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>EXPLORAR</Text><Text style={[styles.title, { color: colors.text, fontSize: 29 * fontScale }]}>Mapa de impacto</Text><Text style={[styles.subtitle, { color: colors.muted, fontSize: 13 * fontScale }]}>Locais de coleta, plantas e reflorestamento no Rio de Janeiro.</Text></View>
    <View style={styles.filters}>{[{ value: 'all', label: 'Todos' }, { value: 'event', label: 'Eventos do app' }, { value: 'disposal', label: 'Coleta e reciclagem' }, { value: 'plantSale', label: 'Plantas' }].map((filter) => <TouchableOpacity key={filter.value} onPress={() => setActiveType(filter.value as LocationType | 'all')} style={[styles.filter, activeType === filter.value && { backgroundColor: colors.primary, borderColor: colors.primary }]}><Text style={[styles.filterText, { color: activeType === filter.value ? '#FFF' : colors.text }]}>{filter.label}</Text></TouchableOpacity>)}</View>
    <View style={styles.map}><Text style={[styles.mapTitle, { color: colors.muted }]}>Rio de Janeiro</Text>{visiblePlaces.map((place, index) => <TouchableOpacity key={place.id} accessibilityLabel={place.title} style={[styles.marker, { backgroundColor: markerColors[place.type], top: `${8 + (index * 13) % 78}%`, left: `${3 + (index * 19) % 91}%` }]} onPress={() => setSelected(place)}><Text style={styles.markerText}>{place.type === 'event' ? 'E' : place.type === 'disposal' ? 'C' : 'P'}</Text></TouchableOpacity>)}</View>
    <MapLegend style={styles.legend} textColor={colors.text} />
    <View style={[styles.summary, { backgroundColor: colors.surface }]}><View><Text style={[styles.panelTitle, { color: colors.text }]}>{filteredPlaces.length} locais exibidos</Text><Text style={[styles.panelSub, { color: colors.muted }]}>{loadingPlaces ? 'Buscando no Rio de Janeiro...' : placesError ? 'Não foi possível atualizar agora.' : 'Dados atualizados agora'}</Text></View><TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={() => setModalVisible(true)}><Text style={styles.addButtonText}>+ Cadastrar evento</Text></TouchableOpacity></View>
    <Text style={[styles.listTitle, { color: colors.text, fontSize: 20 * fontScale }]}>Locais próximos</Text>
    {loadingPlaces ? <Text style={[styles.empty, { color: colors.muted }]}>Buscando locais...</Text> : visiblePlaces.length === 0 ? <Text style={[styles.empty, { color: colors.muted }]}>{placesError ? 'A busca não foi concluída. Tente atualizar.' : 'Nenhum local encontrado.'}</Text> : visiblePlaces.map((place) => <TouchableOpacity key={`list-${place.id}`} style={[styles.placeCard, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => setSelected(place)}><View style={[styles.placeBadge, { backgroundColor: markerColors[place.type] }]}><Text style={styles.placeBadgeText}>{place.type === 'event' ? 'E' : place.type === 'disposal' ? 'C' : place.type === 'plantSale' ? 'P' : 'R'}</Text></View><View style={styles.placeCopy}><Text style={[styles.placeTitle, { color: colors.text, fontSize: 14 * fontScale }]}>{place.title}</Text><Text style={[styles.placeDescription, { color: colors.muted, fontSize: 12 * fontScale }]}>{place.description}</Text><Text style={[styles.placeSource, { color: colors.primary }]}>{place.source === 'google' ? 'Google Places' : place.source === 'openstreetmap' ? 'OpenStreetMap' : 'Evento EcoAção'}</Text></View></TouchableOpacity>)}
    {selected && (
      <PlaceDetailCard
        place={selected}
        isOwner={selected.createdBy === user?.id}
        canViewCreator={false}
        onDelete={deleteEvent}
        onClose={() => setSelected(null)}
        colors={colors}
        style={styles.selectedCard}
      />
    )}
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

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingBottom: 10 }, filter: { borderWidth: 1, borderColor: '#D8E0D7', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 }, filterText: { fontSize: 11, fontWeight: '700' },
  container: { flex: 1 }, content: { paddingBottom: 100 }, header: { padding: 22, paddingTop: 55 }, kicker: { fontWeight: '700', letterSpacing: 1.5 }, title: { fontWeight: '800', marginTop: 7 }, subtitle: { marginTop: 6, lineHeight: 19 }, map: { height: 360, margin: 16, marginTop: 0, borderRadius: 18, backgroundColor: '#DDEBDA', position: 'relative', overflow: 'hidden' }, mapTitle: { textAlign: 'center', marginTop: 20, fontWeight: '700' }, marker: { position: 'absolute', width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, markerText: { color: '#FFF', fontWeight: '800', fontSize: 11 }, legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 22, paddingBottom: 8 }, summary: { margin: 16, marginTop: 8, padding: 16, borderRadius: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, panelTitle: { fontWeight: '800', fontSize: 15 }, panelSub: { fontSize: 11, marginTop: 3 }, addButton: { borderRadius: 10, paddingHorizontal: 13, paddingVertical: 11 }, addButtonText: { color: '#FFF', fontSize: 12, fontWeight: '800' }, listTitle: { marginHorizontal: 22, marginTop: 8, marginBottom: 10, fontWeight: '800' }, empty: { textAlign: 'center', margin: 25 }, placeCard: { marginHorizontal: 16, marginBottom: 9, borderRadius: 13, borderWidth: 1, padding: 12, flexDirection: 'row', alignItems: 'center' }, placeBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }, placeBadgeText: { color: '#FFF', fontWeight: '800' }, placeCopy: { flex: 1, marginLeft: 11 }, placeTitle: { fontWeight: '800' }, placeDescription: { marginTop: 3 }, placeSource: { fontSize: 10, fontWeight: '700', marginTop: 5 }, selectedCard: { bottom: 110 },
});
