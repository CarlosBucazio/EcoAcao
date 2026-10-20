import { useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthScreen } from '../screens/cadastro/AuthScreen';
import { HomeScreen } from '../screens/home/HomeScreen';
import MapScreen from '../screens/map/MapScreen';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { useAppSettings } from '../context/AppSettingsContext';
import { ROUTES } from './routeNames';
import { RoutesProps, RootTabParamList } from './types';
import { getTabScreenOptions } from './tabScreenOptions';
import { TabIcon } from './TabIcon';
import { NotificationsTabIcon } from './NotificationsTabIcon';

const Tab = createBottomTabNavigator<RootTabParamList>();

export function TabRoutes({ user, onAuthenticated, onSignOut, onUserUpdate }: RoutesProps) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale } = useAppSettings();
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  return (
    <Tab.Navigator screenOptions={getTabScreenOptions({ colors, fontScale }, insets)}>
      <Tab.Screen
        name={ROUTES.home}
        options={{
          tabBarLabel: 'Inicio',
          tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'home' : 'home-outline'} />,
        }}
      >
        {() => <HomeScreen user={user} onUserUpdate={onUserUpdate} />}
      </Tab.Screen>

      <Tab.Screen
        name={ROUTES.map}
        options={{
          tabBarLabel: 'Mapa',
          tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'map' : 'map-outline'} />,
        }}
      >
        {() => <MapScreen user={user} />}
      </Tab.Screen>

      <Tab.Screen
        name={ROUTES.profile}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'person' : 'person-outline'} />,
        }}
      >
        {() => <ProfileScreen user={user} onSignOut={onSignOut} onUserUpdate={onUserUpdate} />}
      </Tab.Screen>

      {user && (
        <Tab.Screen
          name={ROUTES.notifications}
          options={{
            tabBarLabel: 'Alertas',
            tabBarIcon: ({ color, focused }) => (
              <NotificationsTabIcon color={color} focused={focused} unread={unreadNotifications} />
            ),
          }}
        >
          {() => <NotificationsScreen user={user} onUnreadChange={setUnreadNotifications} />}
        </Tab.Screen>
      )}

      {!user && (
        <Tab.Screen
          name={ROUTES.account}
          options={{
            tabBarLabel: 'Conta',
            tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'leaf' : 'leaf-outline'} />,
          }}
        >
          {() => <AuthScreen onAuthenticated={onAuthenticated} />}
        </Tab.Screen>
      )}
    </Tab.Navigator>
  );
}
