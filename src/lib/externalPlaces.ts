import { MapPlace } from '../types/navigation';

const googleKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;

export async function loadExternalPlaces(latitude: number, longitude: number, radius = 25000): Promise<MapPlace[]> {
  const [openStreetMap, google] = await Promise.all([
    loadOpenStreetMapPlaces(latitude, longitude, radius),
    googleKey ? loadGooglePlaces(latitude, longitude, radius) : Promise.resolve([]),
  ]);
  const known = new Set<string>();
  return [...google, ...openStreetMap].filter((place) => {
    const key = `${place.title.toLowerCase()}-${place.latitude.toFixed(4)}-${place.longitude.toFixed(4)}`;
    if (known.has(key)) return false;
    known.add(key);
    return true;
  });
}

async function loadOpenStreetMapPlaces(latitude: number, longitude: number, radius: number) {
  const query = `[out:json][timeout:20];(nwr[amenity=recycling](around:${radius},${latitude},${longitude});nwr[amenity=waste_transfer_station](around:${radius},${latitude},${longitude});nwr[shop=garden_centre](around:${radius},${latitude},${longitude});nwr[shop=plant_nursery](around:${radius},${latitude},${longitude});nwr[shop=florist](around:${radius},${latitude},${longitude}););out center tags;`;
  const response = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: query });
  if (!response.ok) return [];
  const payload = await response.json();
  return (payload.elements ?? []).map((item: any): MapPlace => {
    const itemLatitude = item.lat ?? item.center?.lat;
    const itemLongitude = item.lon ?? item.center?.lon;
    const isPlant = item.tags?.shop === 'garden_centre' || item.tags?.shop === 'plant_nursery' || item.tags?.shop === 'florist';
    return { id: `osm-${item.type}-${item.id}`, title: item.tags?.name ?? (isPlant ? 'Ponto de plantas' : 'Ponto de coleta'), description: isPlant ? 'Ponto encontrado no OpenStreetMap. Verifique a licença antes de comprar.' : 'Ponto de coleta encontrado no OpenStreetMap.', latitude: itemLatitude, longitude: itemLongitude, type: isPlant ? 'plantSale' : 'disposal', source: 'openstreetmap' };
  }).filter((place: MapPlace) => Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
}

async function loadGooglePlaces(latitude: number, longitude: number, radius: number) {
  const response = await fetch('https://places.googleapis.com/v1/places:searchNearby', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': googleKey ?? '', 'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.types' }, body: JSON.stringify({ includedTypes: ['recycling_center', 'florist', 'garden_center'], maxResultCount: 20, locationRestriction: { circle: { center: { latitude, longitude }, radius } } }) });
  if (!response.ok) return [];
  const payload = await response.json();
  return (payload.places ?? []).map((place: any): MapPlace => { const isPlant = (place.types ?? []).some((type: string) => type === 'florist' || type === 'garden_center'); return { id: `google-${place.id}`, title: place.displayName?.text ?? 'Ponto no Google Maps', description: `${isPlant ? 'Venda ou distribuição de plantas' : 'Ponto de coleta'}: ${place.formattedAddress ?? ''}`, latitude: place.location.latitude, longitude: place.location.longitude, type: isPlant ? 'plantSale' : 'disposal', source: 'google' }; });
}
