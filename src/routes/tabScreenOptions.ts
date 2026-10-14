import { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import { EdgeInsets } from 'react-native-safe-area-context';
import { useAppSettings } from '../context/AppSettingsContext';

type Settings = ReturnType<typeof useAppSettings>;

export function getTabScreenOptions(settings: Pick<Settings, 'colors' | 'fontScale'>, insets: EdgeInsets): BottomTabNavigationOptions {
  const { colors, fontScale } = settings;
  return {
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.muted,
    tabBarLabelStyle: { fontSize: 10 * fontScale, fontWeight: '700', paddingBottom: 4 },
    tabBarStyle: {
      height: 66 + insets.bottom,
      paddingTop: 8,
      paddingBottom: Math.max(insets.bottom, 5),
      borderTopWidth: 1,
      borderTopColor: colors.border,
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      backgroundColor: colors.surface,
      shadowColor: colors.text,
      shadowOpacity: 0.14,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 5 },
      elevation: 8,
    },
    tabBarItemStyle: { borderRadius: 16, marginHorizontal: 3 },
    tabBarHideOnKeyboard: true,
  };
}
