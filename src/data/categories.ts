import { LocationType, MapPlace } from '../types/navigation';

export const EVENT_CATEGORIES = ['Reciclagem', 'Reflorestamento', 'Distribuição de plantas'] as const;

export type EventCategory = typeof EVENT_CATEGORIES[number];

// Buckets used to translate map marker types (from external sources) into an interest category.
export const CATEGORY_BY_LOCATION_TYPE: Record<LocationType, EventCategory> = {
  disposal: 'Reciclagem',
  seedling: 'Reflorestamento',
  plantSale: 'Distribuição de plantas',
  event: 'Reflorestamento',
};

export function matchesInterests(place: MapPlace, interests: EventCategory[]) {
  const category = (place.category as EventCategory | undefined) ?? CATEGORY_BY_LOCATION_TYPE[place.type];
  return interests.includes(category);
}

export function filterPlaces(places: MapPlace[], interests: EventCategory[], search: string, limit?: number) {
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filtered = places.filter((place) => {
    const text = [place.title, place.description, place.category ?? ''].join(' ').toLocaleLowerCase();
    return matchesInterests(place, interests) && (!normalizedSearch || text.includes(normalizedSearch));
  });
  return limit === undefined ? filtered : filtered.slice(0, limit);
}
