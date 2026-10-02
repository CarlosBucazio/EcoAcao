import { MapPlace } from '../types/navigation';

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
