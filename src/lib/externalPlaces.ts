import { MapPlace } from '../types/navigation';

const googleKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

type OSMElement = {
  type: string;
  id: string | number;
  lat?: number;
  lon?: number;
  center?: { lat?: number; lon?: number };
  tags?: { name?: string; operator?: string; shop?: string };
};

type GooglePlace = {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  types?: string[];
};

export async function loadExternalPlaces(latitude: number, longitude: number, radius = 15000): Promise<MapPlace[]> {
  const [openStreetMapResult, googleResult] = await Promise.allSettled([
    loadOpenStreetMapPlaces(latitude, longitude, radius),
    googleKey ? loadGooglePlaces(latitude, longitude, radius) : Promise.resolve([]),
  ]);
  const openStreetMap = openStreetMapResult.status === 'fulfilled' ? openStreetMapResult.value : [];
  const google = googleResult.status === 'fulfilled' ? googleResult.value : [];
  const known = new Set<string>();
  return [...google, ...openStreetMap].filter((place) => {
    const key = `${place.title.toLowerCase()}-${place.latitude.toFixed(4)}-${place.longitude.toFixed(4)}`;
    if (known.has(key)) return false;
    known.add(key);
    return true;
  }).slice(0, 80);
}

async function loadOpenStreetMapPlaces(latitude: number, longitude: number, radius: number): Promise<MapPlace[]> {
  const query = `[out:json][timeout:20];(nwr[amenity=recycling](around:${radius},${latitude},${longitude});nwr[amenity=waste_transfer_station](around:${radius},${latitude},${longitude});nwr[amenity=waste_disposal](around:${radius},${latitude},${longitude});nwr[amenity=composting](around:${radius},${latitude},${longitude});nwr[recycling_type=centre](around:${radius},${latitude},${longitude});nwr[shop=garden_centre](around:${radius},${latitude},${longitude});nwr[shop=plant_nursery](around:${radius},${latitude},${longitude});nwr[shop=florist](around:${radius},${latitude},${longitude}););out center tags;`;
  const endpoints = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  let response: Response | null = null;
  for (const endpoint of endpoints) {
    try {
      const candidate = await fetch(`${endpoint}?data=${encodeURIComponent(query)}`, { headers: { Accept: 'application/json' } });
      if (candidate.ok) {
        response = candidate;
        break;
      }
    } catch {
      continue;
    }
  }
  if (!response) return [];
  const payload = await response.json() as { elements?: OSMElement[] };
  return (payload.elements ?? []).map((item): MapPlace | null => {
    const itemLatitude = item.lat ?? item.center?.lat;
    const itemLongitude = item.lon ?? item.center?.lon;
    const isPlant = item.tags?.shop === 'garden_centre' || item.tags?.shop === 'plant_nursery' || item.tags?.shop === 'florist';
    const title = item.tags?.name ?? item.tags?.operator;
    if (
      !title
      || typeof itemLatitude !== 'number'
      || typeof itemLongitude !== 'number'
      || !Number.isFinite(itemLatitude)
      || !Number.isFinite(itemLongitude)
    ) return null;
    return { id: `osm-${item.type}-${item.id}`, title, description: isPlant ? 'Viveiro, floricultura ou loja de plantas.' : 'Ponto de coleta, reciclagem ou compostagem.', latitude: itemLatitude, longitude: itemLongitude, type: isPlant ? 'plantSale' : 'disposal', source: 'openstreetmap' };
  }).filter((place: MapPlace | null): place is MapPlace => place !== null && Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
}

async function loadGooglePlaces(latitude: number, longitude: number, radius: number): Promise<MapPlace[]> {
  const response = await fetch('https://places.googleapis.com/v1/places:searchNearby', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': googleKey ?? '',
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.types',
    },
    body: JSON.stringify({
      includedTypes: ['recycling_center', 'florist', 'garden_center'],
      maxResultCount: 20,
      locationRestriction: { circle: { center: { latitude, longitude }, radius } },
    }),
  });
  if (!response.ok) return [];
  const payload = await response.json() as { places?: GooglePlace[] };
  return (payload.places ?? []).flatMap((place): MapPlace[] => {
    if (!place.location) return [];
    const isPlant = (place.types ?? []).some((type) => type === 'florist' || type === 'garden_center');
    return [{
      id: `google-${place.id}`,
      title: place.displayName?.text ?? 'Local no Google Maps',
      description: `${isPlant ? 'Venda ou distribuição de plantas' : 'Ponto de coleta ou reciclagem'}: ${place.formattedAddress ?? ''}`,
      latitude: place.location.latitude,
      longitude: place.location.longitude,
      type: isPlant ? 'plantSale' : 'disposal',
      source: 'google',
    }];
  });
}
