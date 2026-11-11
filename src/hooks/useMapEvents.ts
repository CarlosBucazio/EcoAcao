import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { AuthenticatedUser, MapPlace } from '../types/navigation';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { showError } from '../lib/errors';
import { loadMapPlaces } from '../lib/mapPlaces';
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
  const [placesError, setPlacesError] = useState(false);

  const loadEvents = async () => {
    const result = await loadMapPlaces(INITIAL_REGION.latitude, INITIAL_REGION.longitude);
    setPlaces(result.places);
    setPlacesError(result.failed);
  };

  const eventForm = useEventForm(user, loadEvents);

  useEffect(() => { loadEvents(); }, [user]);

  const visiblePlaces = filterPlaces(places, interests, search);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await loadEvents();
    } finally {
      setRefreshing(false);
    }
  };

  const deleteEvent = async () => {
    if (!selected?.isRemote || !user || selected.createdBy !== user.id || !hasSupabaseConfig) return;
    const { error } = await supabase.from('events').delete().eq('id', selected.id).eq('created_by', user.id);
    if (error) {
      showError('Não foi possível excluir', error);
      return;
    }
    setPlaces((current) => current.filter((place) => place.id !== selected.id));
    setSelected(null);
    Alert.alert('Evento excluído', 'O evento foi removido do mapa.');
  };

  const viewCreator = async () => {
    if (!selected?.createdBy || !user || !hasSupabaseConfig) return;
    const [{ data: profile, error: profileError }, { data: follow, error: followError }] = await Promise.all([
      supabase.rpc('get_creator_profile', { p_creator_id: selected.createdBy }).maybeSingle(),
      supabase.from('follows').select('follower_id').eq('follower_id', user.id).eq('following_id', selected.createdBy).maybeSingle(),
    ]);
    if (profileError || followError) {
      showError('Não foi possível carregar o perfil', profileError ?? followError);
      return;
    }
    const { error: viewError } = await supabase.rpc('record_profile_view', { p_profile_id: selected.createdBy });
    if (viewError) showError('Não foi possível registrar a visualização do perfil', viewError);
    setCreatorName(profile?.name ?? 'Perfil do criador');
    setFollowingCreator(Boolean(follow));
    setProfileVisible(true);
  };

  const toggleFollow = async () => {
    if (!selected?.createdBy || !user || !hasSupabaseConfig) return;
    const result = followingCreator
      ? await supabase.from('follows').delete().eq('follower_id', user.id).eq('following_id', selected.createdBy)
      : await supabase.from('follows').insert({ follower_id: user.id, following_id: selected.createdBy });
    if (result.error) {
      showError('Não foi possível atualizar quem você segue', result.error);
      return;
    }
    setFollowingCreator((current) => !current);
  };

  return {
    initialRegion: INITIAL_REGION,
    placesError,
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
