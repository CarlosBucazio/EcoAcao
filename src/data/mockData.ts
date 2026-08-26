import { EventItem, MapPlace, VideoItem } from '../types/navigation';

export const EVENTS: EventItem[] = [
  {
    id: '1',
    title: 'Mutirao de Plantio',
    date: '28/08/2026',
    points: 50,
    category: 'Reflorestamento',
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=900',
    location: 'Praca Central, 2,4 km',
    hours: 4,
  },
  {
    id: '2',
    title: 'Coleta de Eletronicos',
    date: '30/08/2026',
    points: 30,
    category: 'Descarte',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900',
    location: 'Centro Comunitario, 3,1 km',
    hours: 3,
  },
  {
    id: '3',
    title: 'Horta Comunitaria',
    date: '06/09/2026',
    points: 40,
    category: 'Compostagem',
    image: 'https://images.unsplash.com/photo-1599685315640-1e9d5ecb4ad3?w=900',
    location: 'Vila Verde, 4,8 km',
    hours: 4,
  },
];

export const VIDEOS: VideoItem[] = [
  {
    id: '1',
    title: 'Compostagem em casa: o primeiro passo',
    youtubeUrl: 'https://www.youtube.com/results?search_query=compostagem+em+casa',
    thumbnail: 'https://images.unsplash.com/photo-1591193684612-1128f93d4fda?w=400',
    duration: '08:42',
  },
  {
    id: '2',
    title: 'Como separar seus residuos',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+separar+residuos',
    thumbnail: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400',
    duration: '12:10',
  },
];

export const PLACES: MapPlace[] = [
  { id: 'e1', title: 'Mutirao de Plantio', description: 'Evento neste sabado, 9h', latitude: -23.5617, longitude: -46.6562, type: 'event' },
  { id: 'e2', title: 'Coleta de Eletronicos', description: 'Evento em 30/08, 10h', latitude: -23.555, longitude: -46.643, type: 'event' },
  { id: 'd1', title: 'Ponto Verde Pinheiros', description: 'Eletronicos, pilhas e baterias', latitude: -23.567, longitude: -46.683, type: 'disposal' },
  { id: 'd2', title: 'Cooperativa Recicla SP', description: 'Papel, plastico, vidro e metal', latitude: -23.574, longitude: -46.65, type: 'disposal' },
  { id: 's1', title: 'Viveiro Municipal', description: 'Distribuicao gratuita de mudas', latitude: -23.55, longitude: -46.67, type: 'seedling' },
];
