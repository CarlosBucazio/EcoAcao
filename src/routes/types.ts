import { ReactElement } from 'react';
import { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import { AuthenticatedUser } from '../types/navigation';
import { ROUTES } from './routeNames';

export type RootTabParamList = {
  [ROUTES.home]: undefined;
  [ROUTES.map]: undefined;
  [ROUTES.profile]: undefined;
  [ROUTES.notifications]: undefined;
  [ROUTES.account]: undefined;
};

export type RoutesProps = {
  user: AuthenticatedUser | null;
  onAuthenticated: (user: AuthenticatedUser) => void;
  onSignOut: () => void;
  onUserUpdate: (user: AuthenticatedUser) => void;
};

export type TabRouteDefinition = {
  name: keyof RootTabParamList;
  options: BottomTabNavigationOptions;
  render: () => ReactElement;
};
