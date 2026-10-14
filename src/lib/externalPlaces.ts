import { MapPlace } from '../types/navigation';

const GOOGLE_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
const OVERPASS_ENDPOINTS = [
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const REQUEST_TIMEOUT_MS = 15000;
const MAX_PLACES = 80;

type OSMElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

type GooglePlace = {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  types?: string[];
};

const PLANT_SHOPS = ['garden_centre', 'plant_nursery', 'florist'];

async function fetchWithTimeout(url: string, init: RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function buildOverpassQuery(latitude: number, longitude: number, radius: number) {
  const area = `(around:${radius},${latitude},${longitude})`;
  return `[out:json][timeout:12];(`
    + `nwr["amenity"~"^(recycling|waste_transfer_station|composting)$"]${area};`
    + `nwr["shop"~"^(garden_centre|plant_nursery|florist)$"]${area};`
    + `);out center tags 100;`;
}

async function loadOpenStreetMapPlaces(latitude: number, longitude: number, radius: number): Promise<MapPlace[]> {
  const body = `data=${encodeURIComponent(buildOverpassQuery(latitude, longitude, radius))}`;
  // Os espelhos do Overpass oscilam; vale a primeira resposta válida.
  const requests = OVERPASS_ENDPOINTS.map(async (endpoint) => {
    const response = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body,
    });
    if (!response.ok) throw new Error(`Overpass ${response.status}`);
    const payload = await response.json() as { elements?: OSMElement[] };
    return (payload.elements ?? []).flatMap(osmToPlace);
  });
  return Promise.any(requests);
}

function osmToPlace(item: OSMElement): MapPlace[] {
  const latitude = item.lat ?? item.center?.lat;
  const longitude = item.lon ?? item.center?.lon;
  if (typeof latitude !== 'number' || typeof longitude !== 'number') return [];
  const tags = item.tags ?? {};
  const isPlant = PLANT_SHOPS.includes(tags.shop ?? '');
  const fallback = isPlant ? 'Viveiro / loja de plantas' : 'Ponto de reciclagem';
  return [{
    id: `osm-${item.type}-${item.id}`,
    title: tags.name ?? tags.operator ?? fallback,
    description: isPlant ? 'Viveiro, floricultura ou loja de plantas.' : 'Ponto de coleta, reciclagem ou compostagem.',
    latitude,
    longitude,
    type: isPlant ? 'plantSale' : 'disposal',
    source: 'openstreetmap',
  }];
}

async function loadGooglePlaces(latitude: number, longitude: number, radius: number): Promise<MapPlace[]> {
  const response = await fetchWithTimeout('https://places.googleapis.com/v1/places:searchNearby', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_KEY ?? '',
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.types',
    },
    body: JSON.stringify({
      includedTypes: ['florist', 'garden_center'],
      maxResultCount: 20,
      locationRestriction: { circle: { center: { latitude, longitude }, radius: Math.min(radius, 50000) } },
    }),
  });
  if (!response.ok) throw new Error(`Google Places respondeu ${response.status}`);
  const payload = await response.json() as { places?: GooglePlace[] };
  return (payload.places ?? []).flatMap((place): MapPlace[] => {
    if (!place.location) return [];
    return [{
      id: `google-${place.id}`,
      title: place.displayName?.text ?? 'Local no Google Maps',
      description: `Venda ou distribuição de plantas${place.formattedAddress ? `: ${place.formattedAddress}` : '.'}`,
      latitude: place.location.latitude,
      longitude: place.location.longitude,
      type: 'plantSale',
      source: 'google',
    }];
  });
}

function dedupe(places: MapPlace[]) {
  const known = new Set<string>();
  return places.filter((place) => {
    const key = `${place.title.toLowerCase()}-${place.latitude.toFixed(4)}-${place.longitude.toFixed(4)}`;
    if (known.has(key)) return false;
    known.add(key);
    return true;
  });
}

// Retorna o que conseguir; só lança erro se todas as fontes falharem.
export async function loadExternalPlaces(latitude: number, longitude: number, radius = 10000): Promise<MapPlace[]> {
  const sources = [loadOpenStreetMapPlaces(latitude, longitude, radius)];
  if (GOOGLE_KEY) sources.push(loadGooglePlaces(latitude, longitude, radius));
  const results = await Promise.allSettled(sources);
  const fulfilled = results.filter((r): r is PromiseFulfilledResult<MapPlace[]> => r.status === 'fulfilled');
  if (fulfilled.length === 0) throw new Error('Não foi possível carregar os pontos do mapa.');
  return dedupe(fulfilled.flatMap((r) => r.value)).slice(0, MAX_PLACES);
}
