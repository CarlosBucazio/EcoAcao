import { Text, View } from 'react-native';
import { TabIcon } from './TabIcon';

type Props = { color: string; focused: boolean; unread: number };

export function NotificationsTabIcon({ color, focused, unread }: Props) {
  return (
    <View>
      <TabIcon color={color} name={focused ? 'notifications' : 'notifications-outline'} />
      {unread > 0 && (
        <View
          style={{
            position: 'absolute',
            right: -4,
            top: -3,
            backgroundColor: '#D56D38',
            minWidth: 15,
            height: 15,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: '#FFF', fontSize: 9, fontWeight: '800' }}>{unread > 9 ? '9+' : unread}</Text>
        </View>
      )}
    </View>
  );
}
