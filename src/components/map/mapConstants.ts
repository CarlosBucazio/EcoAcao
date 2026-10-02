import { LocationType } from '../../types/navigation';

export const RIO_DE_JANEIRO_REGION = { latitude: -22.9068, longitude: -43.1729, latitudeDelta: 0.16, longitudeDelta: 0.16 };

export const MARKER_COLORS: Record<LocationType, string> = {
  event: '#D56D38',
  disposal: '#3974A5',
  seedling: '#1B653E',
  plantSale: '#8A5A2B',
};

export function legendLabel(type: LocationType) {
  if (type === 'event') return 'Eventos do EcoAção';
  if (type === 'disposal') return 'Coleta e reciclagem';
  return 'Venda e distribuição de plantas';
}

export const MARKER_LABELS: Record<LocationType, string> = {
  event: 'E',
  disposal: 'C',
  seedling: 'R',
  plantSale: 'P',
};

export function placeSourceLabel(source?: 'supabase' | 'google' | 'openstreetmap' | 'mock') {
  if (source === 'google') return 'Google Places';
  if (source === 'openstreetmap') return 'OpenStreetMap';
  return 'Evento EcoAção';
}
