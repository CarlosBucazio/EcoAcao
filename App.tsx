import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeScreen } from './src/screens/HomeScreen';
import MapScreen from './src/screens/MapScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { AuthenticatedUser } from './src/types/navigation';
import { supabase } from './src/lib/supabase';

const Tab = createBottomTabNavigator();

export default function App() {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.session.user.id).single();
        if (mounted && profile) setUser({ id: data.session.user.id, name: profile.name, bio: profile.bio, totalPoints: profile.total_points, completedEvents: [], birthDate: profile.birth_date ?? '', cep: profile.cep ?? '', email: data.session.user.email ?? '', avatarUrl: profile.avatar_url ?? undefined });
      }
      if (mounted) setSessionReady(true);
    };
    loadSession();
    const { data: listener } = supabase.auth.onAuthStateChange(() => loadSession());
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  if (!sessionReady) return <SafeAreaProvider><View /></SafeAreaProvider>;

  return <SafeAreaProvider><NavigationContainer>
    <StatusBar style="dark" />
    <AppTabs user={user} onAuthenticated={setUser} onSignOut={() => setUser(null)} />
  </NavigationContainer></SafeAreaProvider>;
}

function AppTabs({ user, onAuthenticated, onSignOut }: { user: AuthenticatedUser | null; onAuthenticated: (user: AuthenticatedUser) => void; onSignOut: () => void }) {
  const insets = useSafeAreaInsets();
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  return <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: '#1B653E', tabBarInactiveTintColor: '#8B9890', tabBarLabelStyle: { fontSize: 10, fontWeight: '700', paddingBottom: 4 }, tabBarStyle: { position: 'absolute', left: 14, right: 14, bottom: insets.bottom + 10, height: 66, paddingTop: 8, paddingBottom: 5, borderTopWidth: 0, borderRadius: 22, backgroundColor: '#FFFFFF', shadowColor: '#173A2A', shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 8 }, tabBarItemStyle: { borderRadius: 16, marginHorizontal: 3 }, tabBarHideOnKeyboard: true }}>
      <Tab.Screen name="Inicio" options={{ tabBarLabel: 'Inicio', tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'home' : 'home-outline'} /> }}>{() => <HomeScreen user={user} />}</Tab.Screen>
      <Tab.Screen name="Mapa" options={{ tabBarLabel: 'Mapa', tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'map' : 'map-outline'} /> }}>{() => <MapScreen user={user} />}</Tab.Screen>
      <Tab.Screen name="Perfil" options={{ tabBarLabel: 'Perfil', tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'person' : 'person-outline'} /> }}>{() => <ProfileScreen user={user} onSignOut={onSignOut} />}</Tab.Screen>
      {user && <Tab.Screen name="Notificações" options={{ tabBarLabel: 'Alertas', tabBarIcon: ({ color, focused }) => <View><TabIcon color={color} name={focused ? 'notifications' : 'notifications-outline'} />{unreadNotifications > 0 && <View style={{ position: 'absolute', right: -4, top: -3, backgroundColor: '#D56D38', minWidth: 15, height: 15, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#FFF', fontSize: 9, fontWeight: '800' }}>{unreadNotifications > 9 ? '9+' : unreadNotifications}</Text></View>}</View> }}>{() => <NotificationsScreen user={user} onUnreadChange={setUnreadNotifications} />}</Tab.Screen>}
      {!user && <Tab.Screen name="Conta" options={{ tabBarLabel: 'Conta', tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'leaf' : 'leaf-outline'} /> }}>{() => <AuthScreen onAuthenticated={onAuthenticated} />}</Tab.Screen>}
    </Tab.Navigator>;
}

function TabIcon({ color, name }: { color: string; name: keyof typeof Ionicons.glyphMap }) {
  return <View style={{ alignItems: 'center', justifyContent: 'center', height: 24 }}><Ionicons color={color} size={21} name={name} /></View>;
}
