import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MapPlace } from '../../types/navigation';

type PlaceDetailCardProps = {
  place: MapPlace;
  isOwner: boolean;
  canViewCreator: boolean;
  onViewCreator?: () => void;
  onDelete: () => void;
  onClose: () => void;
  colors?: { surface: string; text: string; muted: string };
  style?: object;
};

export function PlaceDetailCard({ place, isOwner, canViewCreator, onViewCreator, onDelete, onClose, colors, style }: PlaceDetailCardProps) {
  return (
    <View style={[styles.card, colors ? { backgroundColor: colors.surface } : null, style]}>
      {place.imageUrl && <Image source={{ uri: place.imageUrl }} style={styles.image} />}
      <View style={styles.copy}>
        {place.type === 'event' && <Text style={styles.type}>EVENTO</Text>}
        <Text style={[styles.title, colors ? { color: colors.text } : null]}>{place.title}</Text>
        <Text style={[styles.description, colors ? { color: colors.muted } : null]}>{place.description}</Text>
        {canViewCreator && <TouchableOpacity onPress={onViewCreator}><Text style={styles.deleteText}>Ver perfil e seguir</Text></TouchableOpacity>}
        {isOwner && <TouchableOpacity onPress={onDelete}><Text style={styles.deleteText}>Excluir meu evento</Text></TouchableOpacity>}
      </View>
      <TouchableOpacity onPress={onClose}><Text style={[styles.close, colors ? { color: colors.muted } : null]}>x</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute', left: 18, right: 18, backgroundColor: '#FFF', borderRadius: 14, flexDirection: 'row', padding: 14, shadowColor: '#173A2A', shadowOpacity: 0.18, shadowRadius: 10, elevation: 5 },
  image: { width: 60, height: 60, borderRadius: 10, marginRight: 12 },
  copy: { flex: 1 },
  type: { color: '#6F7D72', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#173A2A', fontWeight: '800', fontSize: 15, marginTop: 4 },
  description: { color: '#6F7D72', fontSize: 11, marginTop: 3 },
  deleteText: { color: '#B33A32', fontSize: 11, fontWeight: '800', marginTop: 9 },
  close: { color: '#8B9890', fontSize: 18 },
});
