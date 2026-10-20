import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function TabIcon({ color, name }: { color: string; name: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', height: 24 }}>
      <Ionicons color={color} size={21} name={name} />
    </View>
  );
}
