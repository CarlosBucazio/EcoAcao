import { AuthenticatedUser } from '../../types/navigation';
import { ROUTES } from '../../routes/routeNames';
import { TabRouteDefinition } from '../../routes/types';
import { TabIcon } from '../../components/navigation/TabIcon';
import { ProfileScreen } from './ProfileScreen';

export function createProfileRoute(
  user: AuthenticatedUser | null,
  onSignOut: () => void,
  onUserUpdate: (user: AuthenticatedUser) => void,
): TabRouteDefinition {
  return {
    name: ROUTES.profile,
    options: {
      tabBarLabel: 'Perfil',
      tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'person' : 'person-outline'} />,
    },
    render: () => <ProfileScreen user={user} onSignOut={onSignOut} onUserUpdate={onUserUpdate} />,
  };
}