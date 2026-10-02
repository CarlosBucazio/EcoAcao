import { useState } from 'react';
import { Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthScreen } from '../screens/cadastro/AuthScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import MapScreen from '../screens/map/MapScreen';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { useAppSettings } from '../context/AppSettingsContext';
import { AuthenticatedUser } from '../types/navigation';

const Tab = createBottomTabNavigator();

type AppNavigatorProps = {
  user: AuthenticatedUser | null;
  onAuthenticated: (user: AuthenticatedUser) => void;
  onSignOut: () => void;
  onUserUpdate: (user: AuthenticatedUser) => void;
};

export function AppNavigator({ user, onAuthenticated, onSignOut, onUserUpdate }: AppNavigatorProps) {
  return (
    <NavigationContainer>
      <AppTabs
        user={user}
        onAuthenticated={onAuthenticated}
        onSignOut={onSignOut}
        onUserUpdate={onUserUpdate}
      />
    </NavigationContainer>
  );
}

function AppTabs({ user, onAuthenticated, onSignOut, onUserUpdate }: AppNavigatorProps) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale } = useAppSettings();
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: {
          fontSize: 10 * fontScale,
          fontWeight: '700',
          paddingBottom: 4,
        },
        tabBarStyle: {
          height: 66 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 5),
          borderTopWidth: 1,
          borderTopColor: colors.border,
          borderTopLeftRadius: 18,
          borderTopRightRadius: 18,
          backgroundColor: colors.surface,
          shadowColor: colors.text,
          shadowOpacity: 0.14,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 5 },
          elevation: 8,
        },
        tabBarItemStyle: { borderRadius: 16, marginHorizontal: 3 },
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tab.Screen
        name="Inicio"
        options={{
          tabBarLabel: 'Inicio',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} name={focused ? 'home' : 'home-outline'} />
          ),
        }}
      >
        {() => <HomeScreen user={user} />}
      </Tab.Screen>

      <Tab.Screen
        name="Mapa"
        options={{
          tabBarLabel: 'Mapa',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} name={focused ? 'map' : 'map-outline'} />
          ),
        }}
      >
        {() => <MapScreen user={user} />}
      </Tab.Screen>

      <Tab.Screen
        name="Perfil"
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} name={focused ? 'person' : 'person-outline'} />
          ),
        }}
      >
        {() => <ProfileScreen user={user} onSignOut={onSignOut} onUserUpdate={onUserUpdate} />}
      </Tab.Screen>

      {user && (
        <Tab.Screen
          name="Notificações"
          options={{
            tabBarLabel: 'Alertas',
            tabBarIcon: ({ color, focused }) => (
              <View>
                <TabIcon color={color} name={focused ? 'notifications' : 'notifications-outline'} />
                {unreadNotifications > 0 && (
                  <View
                    style={{
                      position: 'absolute',
                      right: -4,
                      top: -3,
                      backgroundColor: '#D56D38',
                      minWidth: 15,
                      height: 15,
                      borderRadius: 8,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: '#FFF', fontSize: 9, fontWeight: '800' }}>
                      {unreadNotifications > 9 ? '9+' : unreadNotifications}
                    </Text>
                  </View>
                )}
              </View>
            ),
          }}
        >
          {() => <NotificationsScreen user={user} onUnreadChange={setUnreadNotifications} />}
        </Tab.Screen>
      )}

      {!user && (
        <Tab.Screen
          name="Conta"
          options={{
            tabBarLabel: 'Conta',
            tabBarIcon: ({ color, focused }) => (
              <TabIcon color={color} name={focused ? 'leaf' : 'leaf-outline'} />
            ),
          }}
        >
          {() => <AuthScreen onAuthenticated={onAuthenticated} />}
        </Tab.Screen>
      )}
    </Tab.Navigator>
  );
}

function TabIcon({ color, name }: { color: string; name: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', height: 24 }}>
      <Ionicons color={color} size={21} name={name} />
    </View>
  );
}
