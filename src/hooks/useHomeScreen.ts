import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { EVENT_CATEGORIES } from '../data/categories';
import { EVENTS, QUIZ_QUESTIONS, VIDEOS } from '../data/mockData';
import { formatDate, getTimeGreeting } from '../lib/date';
import { hasSupabaseConfig, supabase } from '../lib/supabase';
import { showError } from '../lib/errors';
import { AuthenticatedUser, EventItem } from '../types/navigation';
import { useAppSettings } from '../context/AppSettingsContext';

const EVENT_FIELDS = 'id, title, description, date, points, category, image_url, location, hours, event_end_at';

type RemoteEvent = {
  id: string;
  title: string;
  description?: string;
  date: string;
  points: number;
  category: string;
  image_url: string | null;
  location: string;
  hours: number;
};

export function useHomeScreen(user: AuthenticatedUser | null) {
  const { interests } = useAppSettings();
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [registeredEventIds, setRegisteredEventIds] = useState<string[]>([]);
  const [successInfo, setSuccessInfo] = useState<{ event: EventItem; code: string | null } | null>(null);
  const [events, setEvents] = useState<EventItem[]>(EVENTS);
  const [refreshing, setRefreshing] = useState(false);
  const [quizVisible, setQuizVisible] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [greeting, setGreeting] = useState(getTimeGreeting);
  const isFocused = useIsFocused();

  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesCategory = interests.includes(event.category as (typeof EVENT_CATEGORIES)[number]);
    const normalizedSearch = search.trim().toLocaleLowerCase();
    const searchableText = [event.title, event.category, event.location, event.description ?? ''].join(' ').toLocaleLowerCase();
    return matchesCategory && (!normalizedSearch || searchableText.includes(normalizedSearch));
  }), [events, interests, search]);

  const filteredVideos = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return normalizedSearch ? VIDEOS.filter((video) => video.title.toLocaleLowerCase().includes(normalizedSearch)) : VIDEOS;
  }, [search]);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      if (!user || !hasSupabaseConfig) {
        setRegisteredEventIds([]);
        setEvents(EVENTS);
        return;
      }
      await supabase.rpc('cleanup_expired_participations');
      const [{ data: remoteEvents }, { data: participations }] = await Promise.all([
        loadRemoteEvents(),
        supabase.from('participations').select('event_id').eq('user_id', user.id),
      ]);
      if (!active) return;
      setEvents(mergeEvents(remoteEvents ?? []));
      setRegisteredEventIds((participations ?? []).map((participation: { event_id: string }) => participation.event_id));
    };
    loadHomeData();
    return () => { active = false; };
  }, [user, isFocused]);

  const refresh = async () => {
    setRefreshing(true);
    if (user && hasSupabaseConfig) {
      const { data } = await loadRemoteEvents();
      if (data) setEvents(mergeEvents(data));
    }
    setRefreshing(false);
  };

  const registerForEvent = async () => {
    if (!selectedEvent) return;
    if (!user) {
      Alert.alert('Entre na sua conta', 'Faça login para se cadastrar neste evento.');
      return;
    }
    if (!hasSupabaseConfig) {
      Alert.alert('Modo local', 'A autenticação do banco não está configurada neste ambiente.');
      return;
    }
    if (!selectedEvent.isRemote) {
      Alert.alert('Evento indisponível', 'Este evento demonstrativo ainda não foi cadastrado no banco de dados.');
      return;
    }
    if (registeredEventIds.includes(selectedEvent.id)) return;
    const { data, error } = await supabase
      .from('participations')
      .insert({ user_id: user.id, event_id: selectedEvent.id })
      .select('checkin_code')
      .single();
    if (error) {
      showError('Não foi possível fazer o check-in', error);
      return;
    }
    setRegisteredEventIds((current) => [...current, selectedEvent.id]);
    setSuccessInfo({ event: selectedEvent, code: data?.checkin_code ?? null });
    setSelectedEvent(null);
  };

  const openQuiz = () => {
    setQuizIndex(0);
    setQuizScore(0);
    setQuizFinished(false);
    setQuizVisible(true);
  };

  const answerQuiz = (optionIndex: number) => {
    const nextScore = quizScore + (optionIndex === QUIZ_QUESTIONS[quizIndex].answer ? 1 : 0);
    setQuizScore(nextScore);
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizIndex((current) => current + 1);
      return;
    }
    setQuizFinished(true);
    if (user && nextScore > 0 && hasSupabaseConfig) {
      void supabase
        .from('profiles')
        .update({ total_points: user.totalPoints + 10, updated_at: new Date().toISOString() })
        .eq('id', user.id);
    }
  };

  const quiz = {
    visible: quizVisible,
    currentIndex: quizIndex,
    score: quizScore,
    finished: quizFinished,
    open: openQuiz,
    close: () => setQuizVisible(false),
    answer: answerQuiz,
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setGreeting((current) => {
        const next = getTimeGreeting();
        return current === next ? current : next;
      });
    }, 60_000);

    return () => clearInterval(interval);
  }, []);

  return {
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
  };
}

function loadRemoteEvents() {
  return supabase
    .from('events')
    .select(EVENT_FIELDS)
    .gt('event_end_at', new Date().toISOString())
    .order('date');
}

function mergeEvents(remoteEvents: RemoteEvent[]) {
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