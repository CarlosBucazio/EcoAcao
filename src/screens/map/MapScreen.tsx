import { Platform, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthenticatedUser } from '../../types/navigation';
import { useAppSettings } from '../../context/AppSettingsContext';
import { useMapEvents } from '../../hooks/useMapEvents';
import { EVENT_CATEGORIES } from '../../data/categories';
import { MARKER_COLORS } from '../../components/map/mapConstants';
import { MapHeader } from '../../components/map/MapHeader';
import { MapLegend } from '../../components/map/MapLegend';
import { MapSummaryPanel } from '../../components/map/MapSummaryPanel';
import { FilterChips } from '../../components/home/FilterChips';
import { SearchBar } from '../../components/home/SearchBar';
import { PlaceDetailCard } from '../../components/map/PlaceDetailCard';
import { EventFormModal } from '../../components/map/EventFormModal';
import { CreatorProfileModal } from '../../components/map/CreatorProfileModal';

export default function MapScreen({ user }: { user: AuthenticatedUser | null }) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale, interests, toggleInterest } = useAppSettings();
  const {
    initialRegion, visiblePlaces, search, setSearch, selected, setSelected, refreshing, refresh, deleteEvent,
    creatorName, followingCreator, profileVisible, setProfileVisible, viewCreator, toggleFollow, eventForm,
  } = useMapEvents(user);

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

      <MapView
        style={styles.map}
        initialRegion={initialRegion}
        mapType={Platform.OS === 'android' ? 'none' : 'standard'}
      >
        {Platform.OS === 'android' && (
          <UrlTile
            urlTemplate="https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"
            maximumZ={19}
            tileSize={256}
          />
        )}
        {visiblePlaces.map((place) => (
          <Marker
            key={place.id}
            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
            pinColor={MARKER_COLORS[place.type]}
            title={place.title}
            description={place.description}
            onPress={() => setSelected(place)}
          />
        ))}
      </MapView>

      {Platform.OS === 'android' && (
        <Text style={styles.attribution}>© OpenStreetMap contributors · © CARTO</Text>
      )}

      <MapLegend style={styles.legend} />

      <MapSummaryPanel
        colors={colors}
        countLabel={`${visiblePlaces.length} pontos mapeados`}
        statusLabel="Atualizado agora"
        onAddEvent={eventForm.open}
        style={{ marginBottom: insets.bottom + 16 }}
      />

      {selected && (
        <PlaceDetailCard
          place={selected}
          isOwner={selected.createdBy === user?.id}
          canViewCreator={Boolean(selected.createdBy && selected.createdBy !== user?.id)}
          onViewCreator={viewCreator}
          onDelete={deleteEvent}
          onClose={() => setSelected(null)}
          style={{ bottom: insets.bottom + 100 }}
        />
      )}

      <CreatorProfileModal
        visible={profileVisible}
        creatorName={creatorName}
        following={followingCreator}
        onToggleFollow={toggleFollow}
        onClose={() => setProfileVisible(false)}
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
  map: { height: 420 },
  legend: { marginHorizontal: 18, marginTop: 12, marginBottom: 16, backgroundColor: '#FFF', borderRadius: 12, padding: 10, shadowColor: '#173A2A', shadowOpacity: 0.12, shadowRadius: 8, elevation: 3 },
  attribution: { color: '#6F7D72', fontSize: 10, textAlign: 'right', marginHorizontal: 18, marginTop: 4 },
});
