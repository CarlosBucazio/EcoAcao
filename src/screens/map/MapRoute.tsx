import { AuthenticatedUser } from '../../types/navigation';
import { ROUTES } from '../../routes/routeNames';
import { TabRouteDefinition } from '../../routes/types';
import { TabIcon } from '../../components/navigation/TabIcon';
import MapScreen from './MapScreen';

export function createMapRoute(user: AuthenticatedUser | null): TabRouteDefinition {
  return {
    name: ROUTES.map,
    options: {
      tabBarLabel: 'Mapa',
      tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'map' : 'map-outline'} />,
    },
    render: () => <MapScreen user={user} />,
  };
}