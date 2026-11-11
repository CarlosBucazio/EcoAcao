import { ROUTES } from '../../routes/routeNames';
import { TabRouteDefinition } from '../../routes/types';
import { NotificationsTabIcon } from '../../components/navigation/NotificationsTabIcon';
import { NotificationsScreen } from './NotificationsScreen';
import { NotificationRow } from '../../components/notifications/NotificationListItem';

export function createNotificationsRoute(
  notifications: {
    items: NotificationRow[];
    refreshing: boolean;
    load: () => Promise<void>;
    markRead: (item: NotificationRow) => Promise<void>;
  },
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
    render: () => <NotificationsScreen {...notifications} />,
  };
}