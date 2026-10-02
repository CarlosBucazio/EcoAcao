import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type AuthSwitcherProps = {
  isLogin: boolean;
  onChange: (isLogin: boolean) => void;
};

export function AuthSwitcher({ isLogin, onChange }: AuthSwitcherProps) {
  return (
    <View style={styles.switcher}>
      <TouchableOpacity style={[styles.switchItem, !isLogin && styles.switchActive]} onPress={() => onChange(false)}>
        <Text style={[styles.switchText, !isLogin && styles.switchTextActive]}>Criar conta</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.switchItem, isLogin && styles.switchActive]} onPress={() => onChange(true)}>
        <Text style={[styles.switchText, isLogin && styles.switchTextActive]}>Já tenho conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  switcher: { flexDirection: 'row', backgroundColor: '#E7EDE5', borderRadius: 12, padding: 4, marginBottom: 23 },
  switchItem: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 9 },
  switchActive: { backgroundColor: '#FFF', shadowColor: '#173A2A', shadowOpacity: 0.08, shadowRadius: 5, elevation: 2 },
  switchText: { color: '#758279', fontSize: 12, fontWeight: '700' },
  switchTextActive: { color: '#1B653E' },
});
