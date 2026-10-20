import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EVENT_CATEGORIES } from '../../data/categories';
import { QUIZ_QUESTIONS } from '../../data/mockData';
import { AuthenticatedUser } from '../../types/navigation';
import { useAppSettings } from '../../context/AppSettingsContext';
import { useHomeScreen } from '../../hooks/useHomeScreen';
import { HomeHeader } from '../../components/home/HomeHeader';
import { SearchBar } from '../../components/home/SearchBar';
import { FilterChips } from '../../components/home/FilterChips';
import { EventsSection } from '../../components/home/EventsSection';
import { EventDetailsModal } from '../../components/home/EventDetailsModal';
import { RegistrationSuccessModal } from '../../components/home/RegistrationSuccessModal';
import { QuizModal } from '../../components/home/QuizModal';
import { QuizPromptCard } from '../../components/home/QuizPromptCard';
import { VideosSection } from '../../components/home/VideosSection';

export function HomeScreen({ user, onUserUpdate }: { user: AuthenticatedUser | null; onUserUpdate: (user: AuthenticatedUser) => void }) {
  const insets = useSafeAreaInsets();
  const { colors, fontScale, interests, toggleInterest } = useAppSettings();
  const {
    search,
    setSearch,
    filteredEvents,
    selectedEvent,
    setSelectedEvent,
    registeredEventIds,
    successInfo,
    setSuccessInfo,
    refreshing,
    refresh,
    registerForEvent,
    quiz,
    filteredVideos,
    greeting,
  } = useHomeScreen(user, onUserUpdate);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}
    >
      <HomeHeader colors={colors} fontScale={fontScale} points={user?.totalPoints ?? 0} greeting={greeting} />

      <SearchBar value={search} onChangeText={setSearch} colors={colors} fontScale={fontScale} />
      <FilterChips filters={[...EVENT_CATEGORIES]} activeFilters={interests} colors={colors} onToggle={toggleInterest} />

      <EventsSection
        events={filteredEvents}
        registeredEventIds={registeredEventIds}
        colors={colors}
        fontScale={fontScale}
        onSelectEvent={setSelectedEvent}
      />

      <EventDetailsModal
        event={selectedEvent}
        registered={Boolean(selectedEvent && registeredEventIds.includes(selectedEvent.id))}
        colors={colors}
        onRegister={registerForEvent}
        onClose={() => setSelectedEvent(null)}
      />

      <RegistrationSuccessModal
        event={successInfo?.event ?? null}
        checkinCode={successInfo?.code ?? null}
        colors={colors}
        onClose={() => setSuccessInfo(null)}
      />

      <QuizModal
        visible={quiz.visible}
        questions={QUIZ_QUESTIONS}
        currentIndex={quiz.currentIndex}
        score={quiz.score}
        finished={quiz.finished}
        rewardMessage={quiz.rewardMessage}
        colors={colors}
        onAnswer={quiz.answer}
        onClose={quiz.close}
      />

      <QuizPromptCard colors={colors} onPress={quiz.open} />

      <VideosSection videos={filteredVideos} colors={colors} fontScale={fontScale} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6F1' },
  content: { flexGrow: 1, padding: 22, paddingBottom: 24 },
});

