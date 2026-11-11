import { useEffect, useState } from 'react';
import { AuthenticatedUser } from '../types/navigation';
import { showError } from '../lib/errors';
import { hasSupabaseConfig, supabase } from '../lib/supabase';

export type PublicProfile = {
  id: string;
  name: string;
  bio: string;
  total_points: number;
  instagram: string;
  avatar_url: string | null;
};

export function usePeopleSearch(user: AuthenticatedUser | null) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PublicProfile[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<PublicProfile | null>(null);

  useEffect(() => {
    let active = true;
    const searchTerm = query.trim();

    if (!user || !hasSupabaseConfig || searchTerm.length < 2) {
      setResults([]);
      setSearching(false);
      return () => { active = false; };
    }

    const timeout = setTimeout(async () => {
      setSearching(true);
      try {
        const { data, error } = await supabase.rpc('search_profiles', { p_query: searchTerm });
        if (error) {
          if (active) showError('Não foi possível buscar pessoas', error);
          return;
        }
        if (active) setResults((data ?? []) as PublicProfile[]);
      } catch (error) {
        if (active) showError('Não foi possível buscar pessoas', error);
      } finally {
        if (active) setSearching(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [query, user?.id]);

  const openProfile = async (profile: PublicProfile) => {
    setSelectedProfile(profile);
    if (!hasSupabaseConfig || !user) return;

    const { error } = await supabase.rpc('record_profile_view', { p_profile_id: profile.id });
    if (error) showError('Não foi possível registrar a visualização do perfil', error);
  };

  return {
    query,
    setQuery,
    results,
    searching,
    selectedProfile,
    openProfile,
    closeProfile: () => setSelectedProfile(null),
  };
}
