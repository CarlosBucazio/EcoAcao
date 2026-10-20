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

type QuizRewardResult = {
  awarded: boolean;
  reason?: string;
  total_points?: number;
};

export function useHomeScreen(user: AuthenticatedUser | null, onUserUpdate: (user: AuthenticatedUser) => void) {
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
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizRewardMessage, setQuizRewardMessage] = useState<string | null>(null);
  const [quizFinished, setQuizFinished] = useState(false);
  const [greeting, setGreeting] = useState(getTimeGreeting);
  const isFocused = useIsFocused();

  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesCategory = interests.includes(event.category as (typeof EVENT_CATEGORIES)[number]);
    const normalizedSearch = normalizeSearch(search);
    const searchableText = normalizeSearch([event.title, event.category, event.location, event.description ?? ''].join(' '));
    return matchesCategory && (!normalizedSearch || searchableText.includes(normalizedSearch));
  }), [events, interests, search]);

  const filteredVideos = useMemo(() => {
    const normalizedSearch = normalizeSearch(search);
    return normalizedSearch ? VIDEOS.filter((video) => normalizeSearch(video.title).includes(normalizedSearch)) : VIDEOS;
  }, [search]);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      if (!user || !hasSupabaseConfig) {
        setRegisteredEventIds([]);
        setEvents(EVENTS);
        return;
      }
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
    setQuizAnswers([]);
    setQuizFinished(false);
    setQuizRewardMessage(null);
    setQuizVisible(true);
  };

  const answerQuiz = (optionIndex: number) => {
    const answers = [...quizAnswers, optionIndex];
    setQuizAnswers(answers);
    const nextScore = quizScore + (optionIndex === QUIZ_QUESTIONS[quizIndex].answer ? 1 : 0);
    setQuizScore(nextScore);
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizIndex((current) => current + 1);
      return;
    }
    setQuizFinished(true);
    if (nextScore === 0) {
      setQuizRewardMessage('Tente novamente para ganhar pontos.');
      return;
    }
    if (!user || !hasSupabaseConfig) {
      setQuizRewardMessage('Conecte sua conta ao Supabase para registrar os pontos.');
      return;
    }

    setQuizRewardMessage('Registrando sua recompensa...');
    void supabase.rpc('award_weekly_quiz_reward', { p_answers: answers }).then((result: { data: QuizRewardResult | null; error: unknown | null }) => {
      const { data, error } = result;
      if (error) {
        setQuizRewardMessage('Não foi possível registrar seus pontos. Tente novamente mais tarde.');
        showError('Não foi possível registrar a pontuação', error);
        return;
      }
      if (data?.awarded && typeof data.total_points === 'number') {
        onUserUpdate({ ...user, totalPoints: data.total_points });
        setQuizRewardMessage('Você ganhou +10 pontos no seu perfil.');
      } else if (data?.reason === 'already_awarded' && typeof data.total_points === 'number') {
        onUserUpdate({ ...user, totalPoints: data.total_points });
        setQuizRewardMessage('A recompensa desta semana já foi resgatada.');
      } else {
        setQuizRewardMessage('Tente novamente para ganhar pontos.');
      }
    }).catch((error: unknown) => {
      setQuizRewardMessage('Não foi possível registrar seus pontos. Tente novamente mais tarde.');
      showError('Não foi possível registrar a pontuação', error);
    });
  };

  const quiz = {
    visible: quizVisible,
    currentIndex: quizIndex,
    score: quizScore,
    finished: quizFinished,
    rewardMessage: quizRewardMessage,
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

function normalizeSearch(value: string) {
  return value.trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
