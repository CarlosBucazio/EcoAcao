import { AuthenticatedUser } from '../../types/navigation';
import { ROUTES } from '../../routes/routeNames';
import { TabRouteDefinition } from '../../routes/types';
import { NotificationsTabIcon } from '../../components/navigation/NotificationsTabIcon';
import { NotificationsScreen } from './NotificationsScreen';

export function createNotificationsRoute(
  user: AuthenticatedUser,
  onUnreadChange: (count: number) => void,
  unread: number,
): TabRouteDefinition {
  return {
    name: ROUTES.notifications,
    options: {
      tabBarLabel: 'Alertas',
      tabBarIcon: ({ color, focused }) => (
        <NotificationsTabIcon color={color} focused={focused} unread={unread} />
      ),
    },
    render: () => <NotificationsScreen user={user} onUnreadChange={onUnreadChange} />,
  };
}