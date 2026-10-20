import { useEffect, useState } from 'react';
import { AuthenticatedUser, MapPlace } from '../types/navigation';
import { loadMapPlaces } from '../lib/mapPlaces';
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
  const [refreshing, setRefreshing] = useState(false);
  const [placesError, setPlacesError] = useState(false);

  const loadPlaces = async () => {
    const result = await loadMapPlaces(RIO_LATITUDE, RIO_LONGITUDE);
    setPlaces(result.places);
    setPlacesError(result.failed);
  };

  const eventForm = useEventForm(user, loadPlaces);

  useEffect(() => { loadPlaces(); }, [user]);

  const visiblePlaces = filterPlaces(places, interests, search, MAX_VISIBLE_PLACES);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await loadPlaces();
    } finally {
      setRefreshing(false);
    }
  };

  return {
    visiblePlaces,
    search,
    setSearch,
    placesError,
    refreshing,
    refresh,
    eventForm,
  };
}
