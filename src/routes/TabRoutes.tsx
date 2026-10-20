import { useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSettings } from '../context/AppSettingsContext';
import { RoutesProps, RootTabParamList, TabRouteDefinition } from './types';
import { getTabScreenOptions } from './tabScreenOptions';
import { createHomeRoute } from '../screens/home/HomeRoute';
import { createMapRoute } from '../screens/map/MapRoute';
import { createProfileRoute } from '../screens/profile/ProfileRoute';
import { createNotificationsRoute } from '../screens/notifications/NotificationsRoute';
import { createAccountRoute } from '../screens/cadastro/AccountRoute';

const Tab = createBottomTabNavigator<RootTabParamList>();

export function TabRoutes({ user, onAuthenticated, onSignOut, onUserUpdate }: RoutesProps) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale } = useAppSettings();
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const routes: TabRouteDefinition[] = [
    createHomeRoute(user, onUserUpdate),
    createMapRoute(user),
    createProfileRoute(user, onSignOut, onUserUpdate),
  ];

  if (user) {
    routes.push(createNotificationsRoute(user, setUnreadNotifications, unreadNotifications));
  } else {
    routes.push(createAccountRoute(onAuthenticated));
  }

  return (
    <Tab.Navigator screenOptions={getTabScreenOptions({ colors, fontScale }, insets)}>
      {routes.map((route) => (
        <Tab.Screen key={route.name} name={route.name} options={route.options}>
          {route.render}
        </Tab.Screen>
      ))}
    </Tab.Navigator>
  );
}
