import { AuthenticatedUser } from '../../types/navigation';
import { ROUTES } from '../../routes/routeNames';
import { TabRouteDefinition } from '../../routes/types';
import { TabIcon } from '../../components/navigation/TabIcon';
import { AuthScreen } from './AuthScreen';

export function createAccountRoute(onAuthenticated: (user: AuthenticatedUser) => void): TabRouteDefinition {
  return {
    name: ROUTES.account,
    options: {
      tabBarLabel: 'Conta',
      tabBarIcon: ({ color, focused }) => <TabIcon color={color} name={focused ? 'leaf' : 'leaf-outline'} />,
    },
    render: () => <AuthScreen onAuthenticated={onAuthenticated} />,
  };
}