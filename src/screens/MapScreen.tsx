import React, { useState } from 'react';
import { Alert, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PLACES } from '../data/mockData';
import { LocationType, MapPlace } from '../types/navigation';
import { AuthenticatedUser } from '../types/navigation';
import { supabase } from '../lib/supabase';

const initialRegion: Region = { latitude: -23.5617, longitude: -46.6562, latitudeDelta: 0.08, longitudeDelta: 0.08 };
const markerColors: Record<LocationType, string> = { event: '#D56D38', disposal: '#3974A5', seedling: '#1B653E' };

export default function MapScreen({ user }: { user: AuthenticatedUser | null }) {
  const insets = useSafeAreaInsets();
  const [places, setPlaces] = useState(PLACES);
  const [selected, setSelected] = useState<MapPlace | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const addEvent = async () => {
    if (!newTitle.trim()) return;
    if (!user) { Alert.alert('Entre na sua conta', 'Faca login para cadastrar um evento.'); return; }
    const { data, error } = await supabase.from('events').insert({
      created_by: user.id,
      title: newTitle.trim(),
      description: 'Novo evento cadastrado',
      date: new Date().toISOString().slice(0, 10),
      category: 'Reflorestamento',
      location: 'Local a confirmar',
      latitude: initialRegion.latitude,
      longitude: initialRegion.longitude,
      points: 0,
      hours: 0,
    }).select('id, title, description, latitude, longitude').single();
    if (error || !data) { Alert.alert('Nao foi possivel criar', error?.message ?? 'Tente novamente.'); return; }
    setPlaces((current) => [...current, { ...data, type: 'event' }]);
    setNewTitle(''); setModalVisible(false); Alert.alert('Evento criado', 'Seu evento ja aparece no mapa.');
  };

  return <View style={styles.container}>
    <View style={styles.header}><Text style={styles.kicker}>EXPLORAR</Text><Text style={styles.title}>Mapa de impacto</Text><Text style={styles.subtitle}>Encontre acoes e pontos sustentaveis perto de voce.</Text></View>
    <MapView style={styles.map} initialRegion={initialRegion} showsUserLocation>
      {places.map((place) => <Marker key={place.id} coordinate={{ latitude: place.latitude, longitude: place.longitude }} pinColor={markerColors[place.type]} title={place.title} description={place.description} onPress={() => setSelected(place)} />)}
    </MapView>
    <View style={styles.legend}>{(['event', 'disposal', 'seedling'] as LocationType[]).map((type) => <View key={type} style={styles.legendItem}><View style={[styles.dot, { backgroundColor: markerColors[type] }]} /><Text style={styles.legendText}>{type === 'event' ? 'Eventos' : type === 'disposal' ? 'Descarte' : 'Mudas'}</Text></View>)}</View>
    <View style={[styles.bottomPanel, { marginBottom: insets.bottom + 88 }]}><View><Text style={styles.panelTitle}>{places.length} pontos mapeados</Text><Text style={styles.panelSub}>Atualizado agora na sua regiao</Text></View><TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}><Text style={styles.addButtonText}>+ Cadastrar evento</Text></TouchableOpacity></View>
    {selected && <TouchableOpacity style={[styles.selectedCard, { bottom: insets.bottom + 100 }]} onPress={() => setSelected(null)}><View style={[styles.selectedBar, { backgroundColor: markerColors[selected.type] }]} /><View style={styles.selectedCopy}><Text style={styles.selectedType}>{selected.type === 'event' ? 'EVENTO' : selected.type === 'disposal' ? 'PONTO DE DESCARTE' : 'DISTRIBUICAO DE MUDAS'}</Text><Text style={styles.selectedTitle}>{selected.title}</Text><Text style={styles.selectedDescription}>{selected.description}</Text></View><Text style={styles.close}>x</Text></TouchableOpacity>}
    <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}><View style={styles.modalBackdrop}><View style={styles.modal}><Text style={styles.modalTitle}>Cadastrar novo evento</Text><Text style={styles.modalSubtitle}>Ele sera adicionado ao mapa para a comunidade.</Text><TextInput value={newTitle} onChangeText={setNewTitle} placeholder="Nome do evento" placeholderTextColor="#8B9890" style={styles.modalInput} /><TouchableOpacity style={styles.confirm} onPress={addEvent}><Text style={styles.confirmText}>Adicionar ao mapa</Text></TouchableOpacity><TouchableOpacity onPress={() => setModalVisible(false)}><Text style={styles.cancel}>Cancelar</Text></TouchableOpacity></View></View></Modal>
  </View>;
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: '#F5F6F1' }, header: { paddingHorizontal: 22, paddingTop: 55, paddingBottom: 18 }, kicker: { color: '#6F7D72', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 }, title: { color: '#173A2A', fontSize: 29, fontWeight: '800', marginTop: 7 }, subtitle: { color: '#6F7D72', fontSize: 13, marginTop: 5 }, map: { flex: 1 }, legend: { position: 'absolute', top: 185, left: 18, backgroundColor: '#FFF', borderRadius: 12, padding: 10, gap: 8, shadowColor: '#173A2A', shadowOpacity: 0.12, shadowRadius: 8, elevation: 3 }, legendItem: { flexDirection: 'row', alignItems: 'center' }, dot: { width: 9, height: 9, borderRadius: 5, marginRight: 7 }, legendText: { color: '#405047', fontSize: 11, fontWeight: '600' }, bottomPanel: { backgroundColor: '#FFF', padding: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, panelTitle: { color: '#173A2A', fontWeight: '800', fontSize: 15 }, panelSub: { color: '#8B9890', fontSize: 11, marginTop: 3 }, addButton: { backgroundColor: '#1B653E', borderRadius: 10, paddingHorizontal: 13, paddingVertical: 11 }, addButtonText: { color: '#FFF', fontSize: 12, fontWeight: '800' }, selectedCard: { position: 'absolute', left: 18, right: 18, bottom: 105, backgroundColor: '#FFF', borderRadius: 14, flexDirection: 'row', padding: 14, shadowColor: '#173A2A', shadowOpacity: 0.18, shadowRadius: 10, elevation: 5 }, selectedBar: { width: 5, borderRadius: 3, marginRight: 12 }, selectedCopy: { flex: 1 }, selectedType: { color: '#6F7D72', fontSize: 9, fontWeight: '800', letterSpacing: 1 }, selectedTitle: { color: '#173A2A', fontWeight: '800', fontSize: 15, marginTop: 4 }, selectedDescription: { color: '#6F7D72', fontSize: 11, marginTop: 3 }, close: { color: '#8B9890', fontSize: 18 }, modalBackdrop: { flex: 1, backgroundColor: 'rgba(16, 42, 29, 0.45)', justifyContent: 'flex-end' }, modal: { backgroundColor: '#FFF', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 24, paddingBottom: 36 }, modalTitle: { color: '#173A2A', fontSize: 22, fontWeight: '800' }, modalSubtitle: { color: '#6F7D72', fontSize: 13, marginTop: 5, marginBottom: 20 }, modalInput: { borderWidth: 1, borderColor: '#D8E0D7', borderRadius: 12, padding: 14, color: '#173A2A', fontSize: 14 }, confirm: { backgroundColor: '#1B653E', borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 14 }, confirmText: { color: '#FFF', fontWeight: '800' }, cancel: { textAlign: 'center', color: '#6F7D72', paddingTop: 16, fontWeight: '700' },
});
