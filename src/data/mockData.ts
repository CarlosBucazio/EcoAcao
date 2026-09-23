import { EventItem, MapPlace, VideoItem } from '../types/navigation';

export const EVENTS: EventItem[] = [
  {
    id: '1',
    title: 'Mutirão de Plantio',
    date: '28/08/2026',
    points: 50,
    category: 'Reflorestamento',
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=900',
    location: 'Praça Central, 2,4 km',
    hours: 4,
  },
  {
    id: '2',
    title: 'Coleta de Eletrônicos',
    date: '30/08/2026',
    points: 30,
    category: 'Descarte',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900',
    location: 'Centro Comunitário, 3,1 km',
    hours: 3,
  },
  {
    id: '3',
    title: 'Horta Comunitária',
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
    title: 'Como separar seus resíduos',
    youtubeUrl: 'https://www.youtube.com/results?search_query=como+separar+residuos',
    thumbnail: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400',
    duration: '12:10',
  },
];

export const PLACES: MapPlace[] = [
  { id: 'e1', title: 'Mutirão de Plantio', description: 'Evento neste sábado, 9h', latitude: -23.5617, longitude: -46.6562, type: 'event' },
  { id: 'e2', title: 'Coleta de Eletrônicos', description: 'Evento em 30/08, 10h', latitude: -23.555, longitude: -46.643, type: 'event' },
  { id: 'd1', title: 'Ponto Verde Pinheiros', description: 'Eletrônicos, pilhas e baterias', latitude: -23.567, longitude: -46.683, type: 'disposal' },
  { id: 'd2', title: 'Cooperativa Recicla SP', description: 'Papel, plastico, vidro e metal', latitude: -23.574, longitude: -46.65, type: 'disposal' },
  { id: 'd3', title: 'Centro de Reciclagem da Vila', description: 'Entulho seco, papel, metais e baterias', latitude: -23.548, longitude: -46.631, type: 'disposal' },
  { id: 'd4', title: 'Ponto de Reúso Jardim Botânico', description: 'Eletrônicos, madeira e materiais de construção', latitude: -23.582, longitude: -46.692, type: 'disposal' },
  { id: 'd5', title: 'Coleta de Óleo e Pilhas', description: 'Óleo de cozinha, pilhas e baterias', latitude: -23.538, longitude: -46.659, type: 'disposal' },
  { id: 's1', title: 'Viveiro Municipal', description: 'Distribuição gratuita de mudas', latitude: -23.55, longitude: -46.67, type: 'seedling' },
  { id: 's2', title: 'Horta Comunitária da Praça', description: 'Mudas e orientação para plantio urbano', latitude: -23.533, longitude: -46.648, type: 'seedling' },
  { id: 's3', title: 'Mudas da Vila Verde', description: 'Feiras de troca e distribuição de mudas', latitude: -23.572, longitude: -46.638, type: 'seedling' },
  { id: 'p1', title: 'Floricultura Vida Verde', description: 'Venda de plantas, suculentas e vasos', latitude: -23.559, longitude: -46.675, type: 'plantSale' },
  { id: 'p2', title: 'Jardim de Plantas Sementes da Terra', description: 'Mudas, plantas medicinais e adubos', latitude: -23.577, longitude: -46.661, type: 'plantSale' },
  { id: 'p3', title: 'Viveiro Natureza em Casa', description: 'Plantinhas locais e kits de jardinagem', latitude: -23.545, longitude: -46.687, type: 'plantSale' },
];
