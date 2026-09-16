import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeScreen } from './src/screens/home/HomeScreen';
import MapScreen from './src/screens/map/MapScreen';
import { ProfileScreen } from './src/screens/profile/ProfileScreen';
import { AuthScreen } from './src/screens/cadastro/AuthScreen';
import { NotificationsScreen } from './src/screens/notifications/NotificationsScreen';
import { AuthenticatedUser } from './src/types/navigation';
import { supabase } from './src/lib/supabase';
import { AppSettingsProvider, useAppSettings } from './src/context/AppSettingsContext';

const Tab = createBottomTabNavigator();

export default function App() {
  return <AppSettingsProvider><AppContent /></AppSettingsProvider>;
}

function AppContent() {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.session.user.id).single();
        if (mounted && profile) setUser({ id: data.session.user.id, name: profile.name, bio: profile.bio, totalPoints: profile.total_points, completedEvents: [], birthDate: profile.birth_date ?? '', cep: profile.cep ?? '', email: data.session.user.email ?? '', avatarUrl: profile.avatar_url ?? undefined, instagram: profile.instagram ?? undefined });
      }
      if (mounted) setSessionReady(true);
    };
    loadSession();
    const { data: listener } = supabase.auth.onAuthStateChange(() => loadSession());
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  if (!sessionReady) return <SafeAreaProvider><View /></SafeAreaProvider>;

  return <SafeAreaProvider><NavigationContainer>
    <AppTabs user={user} onAuthenticated={setUser} onSignOut={() => setUser(null)} onUserUpdate={setUser} />
  </NavigationContainer></SafeAreaProvider>;
}

function AppTabs({ user, onAuthenticated, onSignOut, onUserUpdate }: { user: AuthenticatedUser | null; onAuthenticated: (user: AuthenticatedUser) => void; onSignOut: () => void; onUserUpdate: (user: AuthenticatedUser) => void }) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale } = useAppSettings();
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  return <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.muted, tabBarLabelStyle: { fontSize: 10 * fontScale, fontWeight: '700', paddingBottom: 4 }, tabBarStyle: { position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 10, height: 66, paddingTop: 8, paddingBottom: 5, borderTopWidth: 0, borderRadius: 22, backgroundColor: colors.surface, shadowColor: colors.text, shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 8 }, tabBarItemStyle: { borderRadius: 16, marginHorizontal: 3 }, tabBarHideOnKeyboard: true }}>
      <Tab.Screen name="Inicio" options={{ tabBarLabel: 'Inicio', tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'home' : 'home-outline'} /> }}>{() => <HomeScreen user={user} />}</Tab.Screen>
      <Tab.Screen name="Mapa" options={{ tabBarLabel: 'Mapa', tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'map' : 'map-outline'} /> }}>{() => <MapScreen user={user} />}</Tab.Screen>
      <Tab.Screen name="Perfil" options={{ tabBarLabel: 'Perfil', tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'person' : 'person-outline'} /> }}>{() => <ProfileScreen user={user} onSignOut={onSignOut} onUserUpdate={onUserUpdate} />}</Tab.Screen>
      {user && <Tab.Screen name="Notificações" options={{ tabBarLabel: 'Alertas', tabBarIcon: ({ color, focused }) => <View><TabIcon color={color} name={focused ? 'notifications' : 'notifications-outline'} />{unreadNotifications > 0 && <View style={{ position: 'absolute', right: -4, top: -3, backgroundColor: '#D56D38', minWidth: 15, height: 15, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#FFF', fontSize: 9, fontWeight: '800' }}>{unreadNotifications > 9 ? '9+' : unreadNotifications}</Text></View>}</View> }}>{() => <NotificationsScreen user={user} onUnreadChange={setUnreadNotifications} />}</Tab.Screen>}
      {!user && <Tab.Screen name="Conta" options={{ tabBarLabel: 'Conta', tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'leaf' : 'leaf-outline'} /> }}>{() => <AuthScreen onAuthenticated={onAuthenticated} />}</Tab.Screen>}
    </Tab.Navigator>;
}

function TabIcon({ color, name }: { color: string; name: keyof typeof Ionicons.glyphMap }) {
  return <View style={{ alignItems: 'center', justifyContent: 'center', height: 24 }}><Ionicons color={color} size={21} name={name} /></View>;
}
