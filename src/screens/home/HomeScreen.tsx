import React, { useEffect, useMemo, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { EVENTS, VIDEOS } from '../../data/mockData';
import { AuthenticatedUser, EventItem } from '../../types/navigation';
import { supabase } from '../../lib/supabase';
import { useAppSettings } from '../../context/AppSettingsContext';
import { SearchBar } from '../../components/home/SearchBar';
import { FilterChips } from '../../components/home/FilterChips';
import { EventCard } from '../../components/home/EventCard';
import { EventDetailsModal } from '../../components/home/EventDetailsModal';
import { QuizModal, QuizQuestion } from '../../components/home/QuizModal';
import { QuizPromptCard } from '../../components/home/QuizPromptCard';
import { VideoCard } from '../../components/home/VideoCard';

const FILTERS = ['Todos', 'Reflorestamento', 'Descarte', 'Compostagem'];
const QUIZ_QUESTIONS: QuizQuestion[] = [
  { question: 'Qual resíduo deve ser levado a um ponto de coleta específico?', options: ['Casca de fruta', 'Pilhas usadas', 'Folhas secas'], answer: 1 },
  { question: 'Qual prática ajuda a reduzir o desperdício de água?', options: ['Deixar a torneira aberta', 'Lavar a calçada com mangueira', 'Reutilizar água da chuva'], answer: 2 },
  { question: 'O que pode virar composto orgânico?', options: ['Restos de alimentos', 'Vidro quebrado', 'Latas de alumínio'], answer: 0 },
];

export function HomeScreen({ user }: { user: AuthenticatedUser | null }) {
  const { colors, fontScale } = useAppSettings();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todos');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [registeredEventIds, setRegisteredEventIds] = useState<string[]>([]);
  const [events, setEvents] = useState<EventItem[]>(EVENTS);
  const [showAllVideos, setShowAllVideos] = useState(false);
  const [quizVisible, setQuizVisible] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const isFocused = useIsFocused();
  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesFilter = filter === 'Todos' || event.category === filter;
    const normalizedSearch = search.trim().toLocaleLowerCase();
    const searchableText = [event.title, event.category, event.location, event.description ?? ''].join(' ').toLocaleLowerCase();
    const matchesSearch = !normalizedSearch || searchableText.includes(normalizedSearch);
    return matchesFilter && matchesSearch;
  }), [events, filter, search]);

  useEffect(() => {
    let active = true;
    const loadRegistrations = async () => {
      if (!user) { setRegisteredEventIds([]); setEvents(EVENTS); return; }
      await supabase.rpc('cleanup_expired_participations');
      const [{ data: remoteEvents }, { data: participations }] = await Promise.all([
        supabase.from('events').select('id, title, description, date, points, category, image_url, location, hours, event_end_at').gt('event_end_at', new Date().toISOString()).order('date'),
        supabase.from('participations').select('event_id').eq('user_id', user.id),
      ]);
      if (!active) return;
      setEvents(mergeEvents(remoteEvents ?? []));
      setRegisteredEventIds((participations ?? []).map((participation) => participation.event_id));
    };
    loadRegistrations();
    return () => { active = false; };
  }, [user, isFocused]);

  const refresh = async () => {
    setRefreshing(true);
    const { data: remoteEvents } = user ? await supabase.from('events').select('id, title, description, date, points, category, image_url, location, hours, event_end_at').gt('event_end_at', new Date().toISOString()).order('date') : { data: null };
    if (remoteEvents) setEvents(mergeEvents(remoteEvents));
    setRefreshing(false);
  };

  const registerForEvent = async () => {
    if (!selectedEvent) return;
    if (!user) {
      Alert.alert('Entre na sua conta', 'Faça login para se cadastrar neste evento.');
      return;
    }
    if (!selectedEvent.isRemote) {
      Alert.alert('Evento indisponível', 'Este evento demonstrativo ainda não foi cadastrado no banco de dados.');
      return;
    }
    if (registeredEventIds.includes(selectedEvent.id)) return;
    const { error } = await supabase.from('participations').insert({ user_id: user.id, event_id: selectedEvent.id });
    if (error) {
      Alert.alert('Não foi possível fazer o check-in', error.message);
      return;
    }
    setRegisteredEventIds((current) => [...current, selectedEvent.id]);
    Alert.alert('Cadastro confirmado', 'Seu check-in foi registrado. Mostre esta tela quando chegar ao evento.');
  };

  const openQuiz = () => {
    setQuizIndex(0);
    setQuizScore(0);
    setQuizFinished(false);
    setQuizVisible(true);
  };

  const answerQuiz = async (answer: number) => {
    const nextScore = quizScore + (answer === QUIZ_QUESTIONS[quizIndex].answer ? 1 : 0);
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizScore(nextScore);
      setQuizIndex((current) => current + 1);
      return;
    }
    setQuizScore(nextScore);
    setQuizFinished(true);
    if (user && nextScore > 0) {
      await supabase.from('profiles').update({ total_points: user.totalPoints + 10, updated_at: new Date().toISOString() }).eq('id', user.id);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.kicker}>BOM DIA</Text>
          <Text style={[styles.title, { color: colors.text, fontSize: 29 * fontScale }]}>Pequenas ações,{"\n"}grandes mudanças.</Text>
        </View>
        <View style={[styles.pointsBubble, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.pointsNumber, { color: colors.primary }]}>0</Text>
          <Text style={[styles.pointsLabel, { color: colors.muted }]}>pontos</Text>
        </View>
      </View>

      <SearchBar value={search} onChangeText={setSearch} colors={colors} fontScale={fontScale} />
      <FilterChips filters={FILTERS} activeFilter={filter} onSelect={setFilter} />

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 19 * fontScale }]}>Perto de você</Text>
        <Text style={[styles.seeAll, { color: colors.primary, fontSize: 12 * fontScale }]}>{filteredEvents.length} eventos</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
        {filteredEvents.map((event) => (
          <EventCard key={event.id} event={event} registered={registeredEventIds.includes(event.id)} colors={colors} onPress={() => setSelectedEvent(event)} />
        ))}
      </ScrollView>

      <EventDetailsModal
        event={selectedEvent}
        registered={Boolean(selectedEvent && registeredEventIds.includes(selectedEvent.id))}
        onRegister={registerForEvent}
        onClose={() => setSelectedEvent(null)}
      />

      <QuizModal
        visible={quizVisible}
        questions={QUIZ_QUESTIONS}
        currentIndex={quizIndex}
        score={quizScore}
        finished={quizFinished}
        onAnswer={answerQuiz}
        onClose={() => setQuizVisible(false)}
      />

      <QuizPromptCard colors={colors} onPress={openQuiz} />

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text, fontSize: 19 * fontScale }]}>Aprenda fazendo</Text>
        <TouchableOpacity onPress={() => setShowAllVideos((current) => !current)}>
          <Text style={[styles.seeAll, { color: colors.primary, fontSize: 12 * fontScale }]}>{showAllVideos ? 'Mostrar menos' : 'Ver tudo'}</Text>
        </TouchableOpacity>
      </View>
      {(showAllVideos ? VIDEOS : VIDEOS.slice(0, 1)).map((video) => (
        <VideoCard key={video.id} video={video} colors={colors} />
      ))}
    </ScrollView>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-');
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function mergeEvents(remoteEvents: Array<{ id: string; title: string; description?: string; date: string; points: number; category: string; image_url: string | null; location: string; hours: number }>) {
  const remote = remoteEvents.map((event) => ({
    id: event.id,
    title: event.title,
    date: formatDate(event.date),
    points: event.points,
    category: event.category,
    description: event.description,
    image: event.image_url ?? EVENTS[0].image,
    location: event.location,
    hours: event.hours,
    isRemote: true,
  }));
  return [...remote, ...EVENTS.filter((mock) => !remote.some((event) => event.title.toLocaleLowerCase() === mock.title.toLocaleLowerCase()))];
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6F1' },
  content: { padding: 22, paddingTop: 55, paddingBottom: 28 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  kicker: { color: '#6F7D72', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { color: '#173A2A', fontSize: 29, lineHeight: 33, fontWeight: '800', marginTop: 8 },
  pointsBubble: { backgroundColor: '#DDEBDA', borderRadius: 30, width: 62, height: 62, alignItems: 'center', justifyContent: 'center' },
  pointsNumber: { color: '#1B653E', fontWeight: '800', fontSize: 19 },
  pointsLabel: { color: '#47735B', fontSize: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 19, fontWeight: '800', color: '#173A2A' },
  seeAll: { fontSize: 12, color: '#1B653E', fontWeight: '700' },
  carousel: { gap: 14, paddingBottom: 22 },
});
