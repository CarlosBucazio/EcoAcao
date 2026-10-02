import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { AuthenticatedUser, MapPlace } from '../types/navigation';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { loadExternalPlaces } from '../lib/externalPlaces';
import { EVENT_MAP_FIELDS, mapEventRowsToPlaces } from '../lib/mapPlaces';
import { filterPlaces } from '../data/categories';
import { RIO_DE_JANEIRO_REGION } from '../components/map/mapConstants';
import { useAppSettings } from '../context/AppSettingsContext';
import { useEventForm } from './useEventForm';

const INITIAL_REGION = RIO_DE_JANEIRO_REGION;

export function useMapEvents(user: AuthenticatedUser | null) {
  const { interests } = useAppSettings();
  const [places, setPlaces] = useState<MapPlace[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<MapPlace | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [creatorName, setCreatorName] = useState('');
  const [followingCreator, setFollowingCreator] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);

  const loadEvents = async () => {
    if (!hasSupabaseConfig) {
      const externalPlaces = await loadExternalPlaces(INITIAL_REGION.latitude, INITIAL_REGION.longitude);
      setPlaces(externalPlaces);
      return;
    }
    const { data } = await supabase.from('events').select(EVENT_MAP_FIELDS).gt('event_end_at', new Date().toISOString());
    const externalPlaces = await loadExternalPlaces(INITIAL_REGION.latitude, INITIAL_REGION.longitude);
    setPlaces([...externalPlaces, ...mapEventRowsToPlaces(data ?? [])]);
  };

  const eventForm = useEventForm(user, loadEvents);

  useEffect(() => { loadEvents(); }, [user]);

  const visiblePlaces = filterPlaces(places, interests, search);

  const refresh = async () => {
    setRefreshing(true);
    if (user || !hasSupabaseConfig) await loadEvents();
    setRefreshing(false);
  };

  const deleteEvent = async () => {
    if (!selected?.isRemote || !user || selected.createdBy !== user.id || !hasSupabaseConfig) return;
    const { error } = await supabase.from('events').delete().eq('id', selected.id).eq('created_by', user.id);
    if (error) {
      Alert.alert('Não foi possível excluir', error.message);
      return;
    }
    setPlaces((current) => current.filter((place) => place.id !== selected.id));
    setSelected(null);
    Alert.alert('Evento excluído', 'O evento foi removido do mapa.');
  };

  const viewCreator = async () => {
    if (!selected?.createdBy || !user || !hasSupabaseConfig) return;
    const [{ data: profile }, { data: follow }] = await Promise.all([
      supabase.from('profiles').select('name, bio').eq('id', selected.createdBy).single(),
      supabase.from('follows').select('follower_id').eq('follower_id', user.id).eq('following_id', selected.createdBy).maybeSingle(),
    ]);
    setCreatorName(profile?.name ?? 'Perfil do criador');
    setFollowingCreator(Boolean(follow));
    setProfileVisible(true);
  };

  const toggleFollow = async () => {
    if (!selected?.createdBy || !user || !hasSupabaseConfig) return;
    if (followingCreator) await supabase.from('follows').delete().eq('follower_id', user.id).eq('following_id', selected.createdBy);
    else await supabase.from('follows').insert({ follower_id: user.id, following_id: selected.createdBy });
    setFollowingCreator((current) => !current);
  };

  return {
    initialRegion: INITIAL_REGION,
    visiblePlaces,
    search,
    setSearch,
    selected,
    setSelected,
    refreshing,
    refresh,
    deleteEvent,
    creatorName,
    followingCreator,
    profileVisible,
    setProfileVisible,
    viewCreator,
    toggleFollow,
    eventForm,
  };
}
