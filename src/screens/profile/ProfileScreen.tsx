import { RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthenticatedUser } from '../../types/navigation';
import { useAppSettings } from '../../context/AppSettingsContext';
import { useProfileScreen } from '../../hooks/useProfileScreen';
import { SettingsModal } from '../../components/settings/SettingsModal';
import { ProfileMenu } from '../../components/profile/ProfileMenu';
import { ProfileHero } from '../../components/profile/ProfileHero';
import { ProfileStats } from '../../components/profile/ProfileStats';
import { HistoryCard } from '../../components/profile/HistoryCard';
import { EmptyProfileState } from '../../components/profile/EmptyProfileState';
import { AccountFieldsForm } from '../../components/profile/AccountFieldsForm';
import { PeopleSearch } from '../../components/profile/PeopleSearch';

type ProfileScreenProps = {
  user: AuthenticatedUser | null;
  onSignOut: () => void;
  onUserUpdate: (user: AuthenticatedUser) => void;
};

export function ProfileScreen({ user, onSignOut, onUserUpdate }: ProfileScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale, t } = useAppSettings();
  const {
    form, updateField, avatar, chooseAvatar,
    menuVisible, setMenuVisible, settingsVisible, setSettingsVisible,
    editing, setEditing, refreshing, refresh, participations, saveProfile, signOut,
  } = useProfileScreen(user, onUserUpdate, onSignOut);
  const { name, birthDate, cep, street, neighborhood, city, bio, instagram } = form;

  if (!user) return <EmptyProfileState colors={colors} fontScale={fontScale} />;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.kicker, { color: colors.muted, fontSize: 11 * fontScale }]}>MINHA JORNADA</Text>
          <Text style={[styles.title, { color: colors.text, fontSize: 29 * fontScale }]}>Meu perfil</Text>
        </View>
        <TouchableOpacity
          style={styles.menuButton}
          accessibilityRole="button"
          accessibilityLabel="Abrir configurações do perfil"
          onPress={() => setMenuVisible((current) => !current)}
        >
          <Text style={[styles.menuButtonIcon, { color: colors.primary }]}>☰</Text>
        </TouchableOpacity>
      </View>

      <ProfileMenu
        visible={menuVisible}
        colors={colors}
        fontScale={fontScale}
        editLabel="Editar perfil"
        settingsLabel={t('settings')}
        logoutLabel={t('logout')}
        onEdit={() => { setEditing(true); setMenuVisible(false); }}
        onOpenSettings={() => { setSettingsVisible(true); setMenuVisible(false); }}
        onSignOut={signOut}
      />

      <ProfileHero
        colors={colors}
        fontScale={fontScale}
        name={user.name}
        email={user.email}
        instagram={instagram}
        avatar={avatar}
        onChooseAvatar={chooseAvatar}
      />

      <PeopleSearch user={user} colors={colors} fontScale={fontScale} />

      <ProfileStats
        totalPoints={user.totalPoints}
        completedEventsCount={participations.length}
        totalHours={participations.reduce((sum, event) => sum + (event.hours ?? 0), 0)}
      />

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Sobre mim</Text>
        {editing && (
          <TouchableOpacity onPress={saveProfile}>
            <Text style={[styles.save, { color: colors.primary, fontSize: 13 * fontScale }]}>{t('save')}</Text>
          </TouchableOpacity>
        )}
      </View>
      <TextInput
        style={[styles.bioInput, { backgroundColor: editing ? colors.surface : colors.input, color: colors.text, fontSize: 13 * fontScale, borderColor: colors.border }]}
        multiline
        value={bio}
        onChangeText={updateField('bio')}
        editable={editing}
      />

      {editing && (
        <AccountFieldsForm
          colors={colors}
          fontScale={fontScale}
          sectionTitleStyle={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}
          name={name} onChangeName={updateField('name')}
          email={form.email} onChangeEmail={updateField('email')}
          birthDate={birthDate} onChangeBirthDate={updateField('birthDate')}
          cep={cep} onChangeCep={updateField('cep')}
          street={street} onChangeStreet={updateField('street')}
          neighborhood={neighborhood} onChangeNeighborhood={updateField('neighborhood')}
          city={city} onChangeCity={updateField('city')}
        />
      )}

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Instagram</Text>
      </View>
      <TextInput
        style={[styles.bioInput, { backgroundColor: editing ? colors.surface : colors.input, color: colors.text, fontSize: 13 * fontScale, borderColor: colors.border }]}
        value={instagram}
        onChangeText={updateField('instagram')}
        editable={editing}
        placeholder="@seuusuario"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
      />

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 18 * fontScale }]}>Minhas participações</Text>
      </View>
      {participations.length === 0 ? (
        <Text style={[styles.emptyParticipations, { color: colors.muted }]}>Você ainda não se cadastrou em nenhum evento. Faça seu check-in na tela inicial.</Text>
      ) : (
        participations.map((event) => <HistoryCard key={event.id} event={event} />)
      )}

      <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6F1' },
  content: { flexGrow: 1, padding: 22, paddingBottom: 24 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  menuButton: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuButtonIcon: { fontSize: 22 },
  kicker: { color: '#6F7D72', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#173A2A', fontSize: 29, fontWeight: '800', marginTop: 7 },
  save: { color: '#1B653E', fontWeight: '800', fontSize: 13 },
  sectionTitle: { color: '#173A2A', fontSize: 18, fontWeight: '800', marginTop: 26, marginBottom: 11 },
  bioInput: { minHeight: 84, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E3E8E2', padding: 13, color: '#405047', fontSize: 13, textAlignVertical: 'top' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  emptyParticipations: { fontSize: 12, lineHeight: 18, marginBottom: 16 },
});
