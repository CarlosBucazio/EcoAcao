import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { NavigationBar } from 'expo-navigation-bar';
import { AppSettingsProvider, useAppSettings } from '../context/AppSettingsContext';
import { AuthenticatedUser } from '../types/navigation';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { AppNavigator } from './AppNavigator';

const FALLBACK_USER: AuthenticatedUser = {
  id: 'local-guest',
  name: 'Visitante',
  bio: 'Acesso local para visualização do app.',
  totalPoints: 0,
  birthDate: '',
  cep: '',
  email: 'visitante@ecoacao.local',
};

export default function App() {
  return (
    <AppSettingsProvider>
      <SafeAreaProvider>
        <ImmersiveNavigationBar />
        <AppBootstrap />
      </SafeAreaProvider>
    </AppSettingsProvider>
  );
}

function ImmersiveNavigationBar() {
  return Platform.OS === 'android' ? <NavigationBar hidden /> : null;
}

function AppBootstrap() {
  const [user, setUser] = useState<AuthenticatedUser | null>(hasSupabaseConfig ? null : FALLBACK_USER);
  const [sessionReady, setSessionReady] = useState(!hasSupabaseConfig);
  const { colors } = useAppSettings();

  useEffect(() => {
    if (!hasSupabaseConfig) {
      return;
    }

    let mounted = true;

    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.session.user.id)
          .single();

        if (mounted && profile) {
          setUser({
            id: data.session.user.id,
            name: profile.name,
            bio: profile.bio,
            totalPoints: profile.total_points,
            birthDate: profile.birth_date ?? '',
            cep: profile.cep ?? '',
            email: data.session.user.email ?? '',
            avatarUrl: profile.avatar_url ?? undefined,
            instagram: profile.instagram ?? undefined,
          });
        }
      }

      if (mounted) {
        setSessionReady(true);
      }
    };

    loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange(() => loadSession());

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (!sessionReady) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return (
    <>
      <StatusBar style="auto" hidden={Platform.OS === 'android'} />
      <AppNavigator
        user={user}
        onAuthenticated={setUser}
        onSignOut={() => setUser(null)}
        onUserUpdate={setUser}
      />
    </>
  );
}
