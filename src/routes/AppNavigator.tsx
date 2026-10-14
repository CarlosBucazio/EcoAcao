import { DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { useAppSettings } from '../context/AppSettingsContext';
import { linking } from './linking';
import { TabRoutes } from './TabRoutes';
import { RoutesProps } from './types';

export default function AppNavigator(props: RoutesProps) {
  const { colors } = useAppSettings();
  const theme: Theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer linking={linking} theme={theme}>
      <TabRoutes {...props} />
    </NavigationContainer>
  );
}