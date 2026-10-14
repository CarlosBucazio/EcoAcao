import { LinkingOptions } from '@react-navigation/native';
import { ROUTES } from './routeNames';
import { RootTabParamList } from './types';

export const linking: LinkingOptions<RootTabParamList> = {
  prefixes: [],
  config: {
    screens: {
      [ROUTES.home]: '',
      [ROUTES.map]: 'mapa',
      [ROUTES.profile]: 'perfil',
      [ROUTES.notifications]: 'alertas',
      [ROUTES.account]: 'conta',
    },
  },
};
