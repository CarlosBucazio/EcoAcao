import { useEffect, useState } from 'react';
import { AuthenticatedUser, MapPlace } from '../types/navigation';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { loadExternalPlaces } from '../lib/externalPlaces';
import { EVENT_MAP_FIELDS, mapEventRowsToPlaces } from '../lib/mapPlaces';
import { filterPlaces } from '../data/categories';
import { RIO_DE_JANEIRO_REGION } from '../components/map/mapConstants';
import { useAppSettings } from '../context/AppSettingsContext';
import { useEventForm } from './useEventForm';

const RIO_LATITUDE = RIO_DE_JANEIRO_REGION.latitude;
const RIO_LONGITUDE = RIO_DE_JANEIRO_REGION.longitude;
const MAX_VISIBLE_PLACES = 80;

export function useMapEventsWeb(user: AuthenticatedUser | null) {
  const { interests } = useAppSettings();
  const [places, setPlaces] = useState<MapPlace[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<MapPlace | null>(null);
  const [loadingPlaces, setLoadingPlaces] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [placesError, setPlacesError] = useState(false);

  const loadPlaces = async () => {
    setLoadingPlaces(true);
    setPlacesError(false);
    try {
      if (!hasSupabaseConfig) {
        const externalPlaces = await loadExternalPlaces(RIO_LATITUDE, RIO_LONGITUDE);
        setPlaces(externalPlaces);
        return;
      }
      const [{ data }, externalPlaces] = await Promise.all([
        supabase.from('events').select(EVENT_MAP_FIELDS).gt('event_end_at', new Date().toISOString()),
        loadExternalPlaces(RIO_LATITUDE, RIO_LONGITUDE),
      ]);
      setPlaces([...externalPlaces, ...mapEventRowsToPlaces(data ?? [])]);
    } catch {
      setPlacesError(true);
    } finally {
      setLoadingPlaces(false);
    }
  };

  const eventForm = useEventForm(user, loadPlaces);

  useEffect(() => { loadPlaces(); }, [user]);

  const visiblePlaces = filterPlaces(places, interests, search, MAX_VISIBLE_PLACES);

  const refresh = async () => {
    setRefreshing(true);
    await loadPlaces();
    setRefreshing(false);
  };

  const deleteEvent = async () => {
    if (!selected?.isRemote || !user || selected.createdBy !== user.id || !hasSupabaseConfig) return;
    const { error } = await supabase.from('events').delete().eq('id', selected.id).eq('created_by', user.id);
    if (error) return;
    setPlaces((current) => current.filter((place) => place.id !== selected.id));
    setSelected(null);
  };

  return {
    visiblePlaces,
    search,
    setSearch,
    selected,
    setSelected,
    loadingPlaces,
    placesError,
    refreshing,
    refresh,
    deleteEvent,
    eventForm,
  };
}
