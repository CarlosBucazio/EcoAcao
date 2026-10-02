import { EventItem, QuizQuestion, VideoItem } from '../types/navigation';

export const EVENTS: EventItem[] = [
  {
    id: '1',
    title: 'Mutirão de Plantio',
    date: '28/08/2026',
    points: 50,
    category: 'Reflorestamento',
    image: require('../../assets/event-forest.jpg'),
    location: 'Praça Central, 2,4 km',
    hours: 4,
  },
  {
    id: '2',
    title: 'Coleta de Eletrônicos',
    date: '30/08/2026',
    points: 30,
    category: 'Reciclagem',
    image: require('../../assets/event-recycling.jpg'),
    location: 'Centro Comunitário, 3,1 km',
    hours: 3,
  },
  {
    id: '3',
    title: 'Distribuição de Mudas',
    date: '06/09/2026',
    points: 40,
    category: 'Distribuição de plantas',
    image: require('../../assets/event-plants.jpg'),
    location: 'Vila Verde, 4,8 km',
    hours: 4,
  },
];

export const VIDEOS: VideoItem[] = [
  {
    id: '1',
    title: 'Compostagem em casa: o primeiro passo',
    youtubeUrl: 'https://www.youtube.com/results?search_query=compostagem+em+casa',
    thumbnail: require('../../assets/event-plants.jpg'),
    duration: '08:42',
  },
  {
    id: '2',
    title: 'Como separar seus resíduos corretamente',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+separar+residuos+reciclagem',
    thumbnail: require('../../assets/event-recycling.jpg'),
    duration: '12:10',
  },
  {
    id: '3',
    title: 'Reflorestamento: como plantar árvores nativas',
    youtubeUrl: 'https://www.youtube.com/results?search_query=reflorestamento+plantio+de+arvores+nativas',
    thumbnail: require('../../assets/event-forest.jpg'),
    duration: '10:35',
  },
  {
    id: '4',
    title: 'Como cuidar de mudas antes do plantio',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+cuidar+de+mudas+de+arvores',
    thumbnail: require('../../assets/event-plants.jpg'),
    duration: '07:18',
  },
  {
    id: '5',
    title: '5 dicas simples para economizar água em casa',
    youtubeUrl: 'https://www.youtube.com/results?search_query=dicas+para+economizar+agua+em+casa',
    thumbnail: require('../../assets/event-forest.jpg'),
    duration: '06:54',
  },
  {
    id: '6',
    title: 'Pontos de coleta: para onde vai o seu lixo eletrônico',
    youtubeUrl: 'https://www.youtube.com/results?search_query=descarte+correto+de+lixo+eletronico',
    thumbnail: require('../../assets/event-recycling.jpg'),
    duration: '09:27',
  },
  {
    id: '7',
    title: 'Como usar o EcoAção para achar eventos perto de você',
    youtubeUrl: 'https://www.youtube.com/results?search_query=aplicativo+de+sustentabilidade+eventos',
    thumbnail: require('../../assets/event-plants.jpg'),
    duration: '04:12',
  },
  {
    id: '8',
    title: 'Ganhando pontos: sua jornada de impacto no app',
    youtubeUrl: 'https://www.youtube.com/results?search_query=gamificacao+sustentabilidade+aplicativo',
    thumbnail: require('../../assets/event-forest.jpg'),
    duration: '05:03',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  { question: 'Qual resíduo deve ser levado a um ponto de coleta específico?', options: ['Casca de fruta', 'Pilhas usadas', 'Folhas secas'], answer: 1 },
  { question: 'Qual prática ajuda a reduzir o desperdício de água?', options: ['Deixar a torneira aberta', 'Lavar a calçada com mangueira', 'Reutilizar água da chuva'], answer: 2 },
  { question: 'O que pode virar composto orgânico?', options: ['Restos de alimentos', 'Vidro quebrado', 'Latas de alumínio'], answer: 0 },
];
