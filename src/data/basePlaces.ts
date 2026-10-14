import { MapPlace } from '../types/navigation';

// Pontos fixos exibidos mesmo sem internet ou quando a API externa falha.
export const BASE_PLACES: MapPlace[] = [
  { id: 'base-jardim-botanico', title: 'Jardim Botânico do Rio de Janeiro', description: 'Reserva verde com viveiro e ações de plantio e educação ambiental.', latitude: -22.9673, longitude: -43.2243, type: 'seedling', source: 'mock' },
  { id: 'base-parque-lage', title: 'Parque Lage', description: 'Parque com Mata Atlântica preservada e ações de reflorestamento.', latitude: -22.9605, longitude: -43.2121, type: 'seedling', source: 'mock' },
  { id: 'base-floresta-tijuca', title: 'Floresta da Tijuca', description: 'Maior floresta urbana replantada do mundo; mutirões de reflorestamento.', latitude: -22.9519, longitude: -43.2891, type: 'seedling', source: 'mock' },
  { id: 'base-aterro-flamengo', title: 'Parque do Flamengo', description: 'Área verde urbana com ações de plantio e limpeza.', latitude: -22.9296, longitude: -43.1717, type: 'seedling', source: 'mock' },
  { id: 'base-quinta-boa-vista', title: 'Quinta da Boa Vista', description: 'Parque público com ações ambientais e distribuição de mudas.', latitude: -22.9059, longitude: -43.2245, type: 'plantSale', source: 'mock' },
  { id: 'base-parque-madureira', title: 'Parque de Madureira', description: 'Parque com atividades de educação ambiental e plantio comunitário.', latitude: -22.8696, longitude: -43.3408, type: 'plantSale', source: 'mock' },
];
