import { ScrollView, StyleSheet } from 'react-native';
import { AppColors } from '../../context/AppSettingsContext';
import { EventItem } from '../../types/navigation';
import { EventCard } from './EventCard';
import { SectionHeader } from '../shared/SectionHeader';
import { EmptyMessage } from '../shared/EmptyMessage';

type EventsSectionProps = {
  events: EventItem[];
  registeredEventIds: string[];
  colors: AppColors;
  fontScale: number;
  onSelectEvent: (event: EventItem) => void;
};

export function EventsSection({ events, registeredEventIds, colors, fontScale, onSelectEvent }: EventsSectionProps) {
  return (
    <>
      <SectionHeader title="Perto de você" colors={colors} fontScale={fontScale} rightLabel={`${events.length} eventos`} />
      {events.length === 0 ? (
        <EmptyMessage color={colors.muted} text="Nenhum evento para os interesses selecionados. Toque nos filtros acima para ajustar." />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
          {events.map((event) => (
            <EventCard key={event.id} event={event} registered={registeredEventIds.includes(event.id)} colors={colors} onPress={() => onSelectEvent(event)} />
          ))}
        </ScrollView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  carousel: { gap: 14, paddingBottom: 22 },
});
