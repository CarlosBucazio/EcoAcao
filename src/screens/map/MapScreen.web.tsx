import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthenticatedUser } from '../../types/navigation';
import { useAppSettings } from '../../context/AppSettingsContext';
import { useMapEventsWeb } from '../../hooks/useMapEventsWeb';
import { EVENT_CATEGORIES } from '../../data/categories';
import { MapHeader } from '../../components/map/MapHeader';
import { MapSummaryPanel } from '../../components/map/MapSummaryPanel';
import { FilterChips } from '../../components/home/FilterChips';
import { SearchBar } from '../../components/home/SearchBar';
import { EventFormModal } from '../../components/map/EventFormModal';
import { WebMap } from '../../components/map/WebMap';

export default function MapScreenWeb({ user }: { user: AuthenticatedUser | null }) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale, interests, toggleInterest } = useAppSettings();
  const {
    visiblePlaces,
    placesError,
    search,
    setSearch,
    refreshing,
    refresh,
    eventForm,
  } = useMapEventsWeb(user);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
      nestedScrollEnabled
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}
    >
      <MapHeader colors={colors} fontScale={fontScale} subtitle="Encontre ações e eventos perto de você." topInset={insets.top} />

      <View style={styles.filtersRow}>
        <SearchBar value={search} onChangeText={setSearch} colors={colors} fontScale={fontScale} />
        <FilterChips filters={[...EVENT_CATEGORIES]} activeFilters={interests} colors={colors} onToggle={toggleInterest} />
      </View>

      <WebMap places={visiblePlaces} />
      {placesError && (
        <Text style={{ color: colors.muted, marginHorizontal: 22, marginTop: 8, fontSize: 12 }}>Alguns pontos não puderam ser carregados. Puxe para atualizar.</Text>
      )}

      <View style={styles.list}>
        {visiblePlaces.map((place) => (
          <View
            key={place.id}
            style={[styles.placeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.placeTitle, { color: colors.text }]}>{place.title}</Text>
            <Text style={[styles.placeMeta, { color: colors.muted }]}>{place.category}</Text>
            <Text style={[styles.placeDescription, { color: colors.text }]}>{place.description}</Text>
          </View>
        ))}
      </View>

      <MapSummaryPanel
        colors={colors}
        countLabel={`${visiblePlaces.length} pontos mapeados`}
        statusLabel="Atualizado agora"
        onAddEvent={eventForm.open}
        style={{ marginBottom: insets.bottom + 16 }}
      />

      <EventFormModal
        visible={eventForm.visible}
        colors={colors}
        title={eventForm.title}
        onChangeTitle={eventForm.setTitle}
        description={eventForm.description}
        onChangeDescription={eventForm.setDescription}
        category={eventForm.category}
        onChangeCategory={eventForm.setCategory}
        cep={eventForm.cep}
        onChangeCep={eventForm.setCep}
        onCepBlur={eventForm.lookupCep}
        location={eventForm.location}
        onChangeLocation={eventForm.setLocation}
        hours={eventForm.hours}
        onChangeHours={eventForm.setHours}
        imageUri={eventForm.image?.uri ?? null}
        onChooseImage={eventForm.chooseImage}
        saving={eventForm.saving}
        onSave={eventForm.submit}
        onClose={eventForm.close}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6F1' },
  content: { flexGrow: 1, paddingBottom: 24 },
  filtersRow: { paddingHorizontal: 22 },
  list: { paddingHorizontal: 22, paddingTop: 12 },
  placeCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  placeTitle: { fontWeight: '800', fontSize: 18, marginBottom: 4 },
  placeMeta: { fontWeight: '700', marginBottom: 6 },
  placeDescription: { fontSize: 14, lineHeight: 20 },
});
