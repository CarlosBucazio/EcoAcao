import { Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';

type ProfileHeroProps = {
  colors: AppColors;
  fontScale: number;
  name: string;
  email: string;
  instagram: string;
  avatar: string | null;
  onChooseAvatar: () => void;
};

export function ProfileHero({ colors, fontScale, name, email, instagram, avatar, onChooseAvatar }: ProfileHeroProps) {
  return (
    <View style={styles.profileHero}>
      {avatar ? (
        <Image source={{ uri: avatar }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.avatarPlaceholderText, { color: colors.primary }]}>{name.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <TouchableOpacity style={[styles.avatarButton, { backgroundColor: colors.primarySoft }]} onPress={onChooseAvatar}>
        <Text style={[styles.avatarButtonText, { color: colors.primary }]}>Editar foto</Text>
      </TouchableOpacity>
      <Text style={[styles.name, { color: colors.text, fontSize: 20 * fontScale }]}>{name}</Text>
      <Text style={[styles.member, { color: colors.muted, fontSize: 11 * fontScale }]}>{email}</Text>
      {Boolean(instagram) && (
        <TouchableOpacity
          style={[styles.instagramLink, { backgroundColor: colors.primarySoft }]}
          onPress={() => Linking.openURL(`https://instagram.com/${instagram.replace('@', '')}`)}
        >
          <Text style={[styles.instagramText, { color: colors.primary }]}>{instagram}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  profileHero: { alignItems: 'center', marginTop: 25 },
  avatarPlaceholder: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  avatarPlaceholderText: { fontSize: 34, fontWeight: '800' },
  avatar: { width: 88, height: 88, borderRadius: 44 },
  avatarButton: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, marginTop: -7 },
  avatarButtonText: { fontSize: 10, fontWeight: '800' },
  name: { fontWeight: '800', marginTop: 10 },
  member: { marginTop: 3 },
  instagramLink: { marginTop: 8, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  instagramText: { fontWeight: '700', fontSize: 12 },
});
