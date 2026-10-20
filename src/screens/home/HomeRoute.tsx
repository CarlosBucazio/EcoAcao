import { AuthenticatedUser } from '../../types/navigation';
import { HomeScreen } from './HomeScreen';
import { ROUTES } from '../../routes/routeNames';
import { TabIcon } from '../../components/navigation/TabIcon';
import { TabRouteDefinition } from '../../routes/types';

export function createHomeRoute(
  user: AuthenticatedUser | null,
  onUserUpdate: (user: AuthenticatedUser) => void,
): TabRouteDefinition {
  return {
    name: ROUTES.home,
    options: {
      tabBarLabel: 'Inicio',
      tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'home' : 'home-outline'} />,
    },
    render: () => <HomeScreen user={user} onUserUpdate={onUserUpdate} />,
  };
}