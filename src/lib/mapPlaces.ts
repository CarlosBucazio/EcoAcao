import { MapPlace } from '../types/navigation';
import { hasSupabaseConfig, supabase } from './supabase';
import { loadExternalPlaces } from './externalPlaces';
import { BASE_PLACES } from '../data/basePlaces';

export const EVENT_MAP_FIELDS = 'id, title, description, category, latitude, longitude, image_url, created_by';

type EventRow = {
  id: string;
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  image_url: string | null;
  created_by: string;
};

export function mapEventRowsToPlaces(rows: EventRow[]): MapPlace[] {
  return rows.map((event) => ({
    id: event.id,
    title: event.title,
    description: event.description,
    latitude: event.latitude,
    longitude: event.longitude,
    type: 'event',
    category: event.category,
    createdBy: event.created_by,
    imageUrl: event.image_url ?? undefined,
    isRemote: true,
  }));
}

export type LoadedPlaces = { places: MapPlace[]; failed: boolean };

// Eventos do Supabase e pontos externos sÃ£o independentes: a falha de um nÃ£o esconde o outro.
export async function loadMapPlaces(latitude: number, longitude: number): Promise<LoadedPlaces> {
  const [external, events] = await Promise.allSettled([
    loadExternalPlaces(latitude, longitude),
    hasSupabaseConfig
      ? supabase.from('events').select(EVENT_MAP_FIELDS).gt('event_end_at', new Date().toISOString())
      : Promise.resolve({ data: [] as EventRow[], error: null }),
  ]);
  const externalPlaces = external.status === 'fulfilled' ? external.value : [];
  const eventRows = events.status === 'fulfilled' && !events.value.error ? (events.value.data ?? []) : [];
  const failed = external.status === 'rejected' || events.status === 'rejected' || (events.status === 'fulfilled' && Boolean(events.value.error));
  return { places: [...BASE_PLACES, ...externalPlaces, ...mapEventRowsToPlaces(eventRows as EventRow[])], failed };
}

