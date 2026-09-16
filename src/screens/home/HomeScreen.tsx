import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Image, Linking, Modal, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { EVENTS, VIDEOS } from '../../data/mockData';
import { AuthenticatedUser, EventItem } from '../../types/navigation';
import { supabase } from '../../lib/supabase';
import { useAppSettings } from '../../context/AppSettingsContext';

const FILTERS = ['Todos', 'Reflorestamento', 'Descarte', 'Compostagem'];
const QUIZ_QUESTIONS = [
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
        <View style={[styles.pointsBubble, { backgroundColor: colors.primarySoft }]}><Text style={[styles.pointsNumber, { color: colors.primary }]}>0</Text><Text style={[styles.pointsLabel, { color: colors.muted }]}>pontos</Text></View>
      </View>
      <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.searchIcon, { color: colors.primary }]}>/</Text><TextInput placeholder="Buscar eventos, dicas..." placeholderTextColor={colors.muted} value={search} onChangeText={setSearch} style={[styles.searchInput, { color: colors.text, fontSize: 14 * fontScale }]} /></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {FILTERS.map((item) => <TouchableOpacity key={item} onPress={() => setFilter(item)} style={[styles.filter, filter === item && styles.filterActive]}><Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text></TouchableOpacity>)}
      </ScrollView>
      <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: colors.text, fontSize: 19 * fontScale }]}>Perto de você</Text><Text style={[styles.seeAll, { color: colors.primary, fontSize: 12 * fontScale }]}>{filteredEvents.length} eventos</Text></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel}>
        {filteredEvents.map((event) => <TouchableOpacity key={event.id} style={[styles.eventCard, { backgroundColor: colors.surface, borderColor: colors.border }]} activeOpacity={0.9} onPress={() => setSelectedEvent(event)}>
          <Image source={{ uri: event.image }} style={styles.eventImage} /><View style={styles.eventBody}><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Text style={styles.category}>{event.category.toUpperCase()}</Text>{registeredEventIds.includes(event.id) && <Text style={{ color: '#1B653E', fontSize: 9, fontWeight: '800' }}>INSCRITO</Text>}</View><Text style={styles.eventTitle}>{event.title}</Text><Text style={styles.eventMeta}>{event.date}  |  +{event.points} pts</Text><Text style={styles.eventLocation}>{event.location}</Text></View>
        </TouchableOpacity>)}
      </ScrollView>
      <Modal visible={Boolean(selectedEvent)} transparent animationType="slide" onRequestClose={() => setSelectedEvent(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(16, 42, 29, 0.45)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 22 }}>
            {selectedEvent && <>
              <Text style={{ color: '#6F7D72', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>{selectedEvent.category.toUpperCase()}</Text>
              <Text style={{ color: '#173A2A', fontSize: 23, fontWeight: '800', marginTop: 7 }}>{selectedEvent.title}</Text>
              <Text style={{ color: '#6F7D72', fontSize: 12, marginTop: 8 }}>{selectedEvent.date}  |  {selectedEvent.location}</Text>
              <Text style={{ color: '#405047', fontSize: 13, lineHeight: 19, marginTop: 18 }}>Cadastre-se para participar desta ação e apresente esta tela quando chegar ao local.</Text>
              {registeredEventIds.includes(selectedEvent.id) ? <View style={{ backgroundColor: '#E7F1E5', borderRadius: 12, padding: 14, marginTop: 20 }}><Text style={{ color: '#1B653E', fontWeight: '800' }}>✓ Cadastro confirmado</Text><Text style={{ color: '#47735B', fontSize: 12, marginTop: 4 }}>Você está inscrito neste evento.</Text></View> : <TouchableOpacity style={{ backgroundColor: '#1B653E', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 20 }} onPress={registerForEvent}><Text style={{ color: '#FFF', fontWeight: '800' }}>Fazer check-in</Text></TouchableOpacity>}
              <TouchableOpacity onPress={() => setSelectedEvent(null)}><Text style={{ color: '#6F7D72', fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 16 }}>Fechar</Text></TouchableOpacity>
            </>}
          </View>
        </View>
      </Modal>
      <Modal visible={quizVisible} transparent animationType="slide" onRequestClose={() => setQuizVisible(false)}>
        <View style={styles.quizBackdrop}><View style={styles.quizModal}>
          {quizFinished ? <><Text style={styles.quizEyebrow}>RESULTADO</Text><Text style={styles.quizModalTitle}>Você acertou {quizScore} de {QUIZ_QUESTIONS.length} perguntas.</Text><Text style={styles.quizModalSub}>{quizScore > 0 ? 'Você ganhou +10 pontos no seu perfil.' : 'Tente novamente para ganhar pontos.'}</Text><TouchableOpacity style={styles.quizButton} onPress={() => setQuizVisible(false)}><Text style={styles.quizButtonText}>Concluir</Text></TouchableOpacity></> : <><Text style={styles.quizEyebrow}>PERGUNTA {quizIndex + 1} DE {QUIZ_QUESTIONS.length}</Text><Text style={styles.quizModalTitle}>{QUIZ_QUESTIONS[quizIndex].question}</Text>{QUIZ_QUESTIONS[quizIndex].options.map((option, optionIndex) => <TouchableOpacity key={option} style={styles.quizOption} onPress={() => answerQuiz(optionIndex)}><Text style={styles.quizOptionText}>{option}</Text></TouchableOpacity>)}<TouchableOpacity onPress={() => setQuizVisible(false)}><Text style={styles.quizCancel}>Sair do quiz</Text></TouchableOpacity></>}
        </View></View>
      </Modal>
      <TouchableOpacity style={[styles.quizCard, { backgroundColor: colors.primarySoft }]} onPress={openQuiz}><View style={[styles.quizMark, { backgroundColor: colors.primary }]}><Text style={styles.quizMarkText}>?</Text></View><View style={styles.quizCopy}><Text style={styles.quizEyebrow}>DESAFIO DA SEMANA</Text><Text style={[styles.quizTitle, { color: colors.text }]}>Quiz da sustentabilidade</Text><Text style={[styles.quizSub, { color: colors.muted }]}>Teste seus conhecimentos e ganhe +10 pontos.</Text></View><Text style={[styles.arrow, { color: colors.primary }]}>›</Text></TouchableOpacity>
      <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: colors.text, fontSize: 19 * fontScale }]}>Aprenda fazendo</Text><TouchableOpacity onPress={() => setShowAllVideos((current) => !current)}><Text style={[styles.seeAll, { color: colors.primary, fontSize: 12 * fontScale }]}>{showAllVideos ? 'Mostrar menos' : 'Ver tudo'}</Text></TouchableOpacity></View>
      {(showAllVideos ? VIDEOS : VIDEOS.slice(0, 1)).map((video) => <TouchableOpacity key={video.id} style={[styles.videoCard, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={() => Linking.openURL(video.youtubeUrl)}><View><Image source={{ uri: video.thumbnail }} style={styles.videoImage} /><View style={styles.duration}><Text style={styles.durationText}>{video.duration}</Text></View></View><View style={styles.videoCopy}><Text style={styles.videoEyebrow}>GUIA RÁPIDO</Text><Text style={[styles.videoTitle, { color: colors.text }]}>{video.title}</Text><Text style={[styles.videoLink, { color: colors.primary }]}>Assistir no YouTube  ›</Text></View></TouchableOpacity>)}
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

const styles = StyleSheet.create({ quizBackdrop: { flex: 1, backgroundColor: 'rgba(16, 42, 29, 0.45)', justifyContent: 'flex-end' }, quizModal: { backgroundColor: '#FFF', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 22 }, quizModalTitle: { color: '#173A2A', fontSize: 21, lineHeight: 27, fontWeight: '800', marginTop: 9 }, quizModalSub: { color: '#6F7D72', fontSize: 13, lineHeight: 19, marginTop: 10 }, quizOption: { borderWidth: 1, borderColor: '#D8E0D7', borderRadius: 12, padding: 14, marginTop: 12 }, quizOptionText: { color: '#405047', fontSize: 13, fontWeight: '700' }, quizButton: { backgroundColor: '#1B653E', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 22 }, quizButtonText: { color: '#FFF', fontWeight: '800' }, quizCancel: { color: '#6F7D72', fontSize: 13, fontWeight: '700', textAlign: 'center', marginTop: 18 },
  container: { flex: 1, backgroundColor: '#F5F6F1' }, content: { padding: 22, paddingTop: 55, paddingBottom: 28 }, topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }, kicker: { color: '#6F7D72', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 }, title: { color: '#173A2A', fontSize: 29, lineHeight: 33, fontWeight: '800', marginTop: 8 }, pointsBubble: { backgroundColor: '#DDEBDA', borderRadius: 30, width: 62, height: 62, alignItems: 'center', justifyContent: 'center' }, pointsNumber: { color: '#1B653E', fontWeight: '800', fontSize: 19 }, pointsLabel: { color: '#47735B', fontSize: 10 }, searchBox: { backgroundColor: '#FFF', borderRadius: 14, height: 52, marginTop: 26, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, borderWidth: 1, borderColor: '#E3E8E2' }, searchIcon: { color: '#1B653E', fontSize: 21, fontWeight: '800', transform: [{ rotate: '-20deg' }] }, searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: '#173A2A' }, filters: { gap: 8, paddingVertical: 18 }, filter: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#D8E0D7' }, filterActive: { backgroundColor: '#1B653E', borderColor: '#1B653E' }, filterText: { color: '#6F7D72', fontSize: 12, fontWeight: '600' }, filterTextActive: { color: '#FFF' }, sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }, sectionTitle: { fontSize: 19, fontWeight: '800', color: '#173A2A' }, seeAll: { fontSize: 12, color: '#1B653E', fontWeight: '700' }, carousel: { gap: 14, paddingBottom: 22 }, eventCard: { width: 260, backgroundColor: '#FFF', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#E6EAE4' }, eventImage: { width: '100%', height: 125 }, eventBody: { padding: 14 }, category: { color: '#C56A35', fontSize: 10, fontWeight: '800', letterSpacing: 1 }, eventTitle: { color: '#173A2A', fontSize: 17, fontWeight: '800', marginTop: 5 }, eventMeta: { color: '#617066', fontSize: 12, marginTop: 9 }, eventLocation: { color: '#8B9890', fontSize: 11, marginTop: 6 }, quizCard: { backgroundColor: '#E3EFE0', borderRadius: 16, padding: 17, flexDirection: 'row', alignItems: 'center', marginBottom: 28 }, quizMark: { backgroundColor: '#1B653E', width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }, quizMarkText: { color: '#FFF', fontSize: 25, fontWeight: '800' }, quizCopy: { flex: 1, marginLeft: 13 }, quizEyebrow: { color: '#63816C', fontSize: 9, fontWeight: '800', letterSpacing: 1 }, quizTitle: { color: '#173A2A', fontSize: 16, fontWeight: '800', marginTop: 3 }, quizSub: { color: '#617066', fontSize: 11, marginTop: 3 }, arrow: { color: '#1B653E', fontSize: 28 }, videoCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 9, flexDirection: 'row', marginBottom: 12, borderWidth: 1, borderColor: '#E6EAE4' }, videoImage: { width: 112, height: 76, borderRadius: 9 }, duration: { position: 'absolute', bottom: 5, right: 5, backgroundColor: '#173A2A', paddingHorizontal: 5, paddingVertical: 2, borderRadius: 3 }, durationText: { color: '#FFF', fontSize: 9, fontWeight: '700' }, videoCopy: { flex: 1, marginLeft: 12, justifyContent: 'center' }, videoEyebrow: { color: '#C56A35', fontSize: 9, fontWeight: '800', letterSpacing: 1 }, videoTitle: { color: '#173A2A', fontSize: 14, fontWeight: '700', marginTop: 4 }, videoLink: { color: '#1B653E', fontSize: 11, fontWeight: '700', marginTop: 7 },
});
