  const fs = require('fs');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const output = 'Documentacao_Tecnica_EcoAcao_Respondida.pdf';
const margin = 58;
const sections = [
  ['1. INTRODUÇÃO', [
    'O EcoAção é uma aplicação mobile multiplataforma criada para aproximar pessoas de ações ambientais. O aplicativo reúne eventos, pontos de coleta e reciclagem, locais de venda ou distribuição de plantas, notificações, perfil do usuário e um quiz de sustentabilidade.',
    '1.1 Contextualização do problema e justificativa',
    'Informações sobre reciclagem, distribuição de mudas e ações de reflorestamento costumam ficar espalhadas em redes sociais, grupos de mensagens e páginas diferentes. Essa fragmentação dificulta encontrar uma iniciativa confiável, localizar um ponto próximo e acompanhar a participação individual. O EcoAção centraliza essas informações em uma experiência única, permitindo consultar locais e eventos e registrar a contribuição de cada usuário.',
    'A solução é relevante porque reduz a distância entre o interesse pela sustentabilidade e uma ação concreta. O usuário pode encontrar um ponto de coleta ou uma ação ambiental, consultar detalhes, realizar cadastro e acompanhar seu histórico, pontos e horas complementares.',
    '1.2 Objetivo geral',
    'Desenvolver uma aplicação mobile capaz de conectar pessoas a eventos e locais de interesse ambiental no Rio de Janeiro, permitindo consultar ações, participar de eventos, cadastrar iniciativas, acompanhar informações do perfil e incentivar a educação ambiental.',
    '1.3 Público-alvo e contexto de utilização',
    'O público-alvo é formado por pessoas interessadas em sustentabilidade, estudantes que precisam registrar horas complementares, organizadores de ações ambientais e comunidades que desejam divulgar iniciativas locais. O uso ocorre principalmente em celulares, durante a busca por eventos, no deslocamento até um local ou no registro de uma participação.',
    '1.4 Escopo do Produto Mínimo Viável (MVP)',
    'O MVP implementa cadastro e login, consulta e filtro de eventos, mapa de locais ambientais, busca externa de pontos de coleta e plantas, criação de eventos com foto e localização, inscrições, perfil com edição de dados e foto, notificações, quiz de sustentabilidade, preferências de tema, idioma e acessibilidade. Como trabalho futuro podem ser incluídos aprovação formal de comprovantes, localização em tempo real, painel administrativo, avaliações dos locais e filtros avançados por distância e material aceito.'
  ]],
  ['2. REQUISITOS E REGRAS DO SISTEMA', [
    'Os requisitos descrevem o que o sistema deve fazer ou quais características deve possuir. As regras de negócio representam decisões específicas do EcoAção, como exigir autenticação para cadastrar um evento e permitir que cada usuário exclua somente os próprios eventos.',
    '2.1 Requisitos funcionais e não funcionais',
    'RF01 - O sistema deve permitir criar uma conta com nome, data de nascimento, CEP, endereço, e-mail e senha.',
    'RF02 - O sistema deve permitir autenticar e encerrar a sessão de um usuário.',
    'RF03 - O sistema deve permitir consultar, pesquisar e filtrar eventos ambientais.',
    'RF04 - O sistema deve exibir no mapa eventos do EcoAção, pontos identificados de coleta/reciclagem e locais de venda ou distribuição de plantas.',
    'RF05 - O sistema deve permitir cadastrar um evento com título, descrição, foto, duração, endereço e coordenadas.',
    'RF06 - O sistema deve permitir realizar inscrição em eventos cadastrados no banco.',
    'RF07 - O sistema deve permitir visualizar e editar informações da conta e do perfil.',
    'RF08 - O sistema deve permitir alterar a foto de perfil e armazenar sua referência no banco de dados.',
    'RF09 - O sistema deve exibir notificações de novos eventos e novos seguidores.',
    'RF10 - O sistema deve apresentar um quiz de sustentabilidade e registrar pontos quando o usuário acerta pelo menos uma resposta.',
    'RF11 - O sistema deve permitir escolher tema claro/escuro, idioma, tamanho do texto e cor de destaque.',
    'RNF01 - Usabilidade: a navegação deve manter padrões visuais consistentes e textos compreensíveis.',
    'RNF02 - Compatibilidade: a aplicação deve funcionar com Expo em Android, iOS e web.',
    'RNF03 - Segurança: os dados devem ser acessados conforme políticas de autenticação e RLS do Supabase.',
    'RNF04 - Persistência: sessão, perfil, eventos e fotos devem permanecer disponíveis após fechar o aplicativo.',
    'RNF05 - Acessibilidade: controles devem possuir rótulos, tamanhos de texto ajustáveis e contraste adequado.',
    '2.2 Histórias de usuário',
    'Como visitante, quero criar uma conta para participar de eventos ambientais.',
    'Como usuário, quero buscar eventos por texto ou categoria para encontrar uma ação adequada.',
    'Como usuário, quero visualizar pontos de coleta e locais de plantas no mapa para decidir onde ir.',
    'Como usuário, quero me inscrever em um evento para registrar minha participação.',
    'Como organizador, quero cadastrar um evento com foto e localização para divulgá-lo.',
    'Como usuário, quero editar meus dados e minha foto para manter meu perfil atualizado.',
    'Como usuário, quero responder um quiz para aprender sobre sustentabilidade e ganhar pontos.',
    'Como usuário, quero ajustar tema, idioma e tamanho do texto para usar o app com mais conforto.',
    '2.3 Principais regras de negócio',
    'As regras abaixo representam decisões que controlam o comportamento do EcoAção e suas restrições de dados.'
  ]],
  ['3. TECNOLOGIAS E FERRAMENTAS UTILIZADAS', [
    'React Native: biblioteca usada para construir interfaces mobile com componentes reutilizáveis.',
    'Expo SDK 57: conjunto de ferramentas que simplifica execução, testes e acesso a recursos do dispositivo.',
    'TypeScript: extensão do JavaScript que permite declarar tipos e encontrar inconsistências durante a compilação.',
    'React Navigation: organiza a navegação entre as abas Início, Mapa, Perfil, Notificações e Conta.',
    'Supabase: fornece autenticação, banco PostgreSQL, Storage de imagens e API REST.',
    'AsyncStorage: guarda localmente a sessão do Supabase e as preferências de acessibilidade.',
    'react-native-maps: apresenta o mapa nativo em Android e iOS.',
    'Expo Image Picker: permite escolher imagens da galeria para eventos e perfil.',
    'OpenStreetMap/Overpass: fonte externa de locais identificados de coleta, reciclagem, compostagem e plantas.',
    'Google Places: fonte opcional configurada por chave pública para complementar os locais.',
    'Node.js e npm: executam ferramentas do projeto e instalam dependências.'
  ]],
  ['4. ORGANIZAÇÃO E ARQUITETURA DA SOLUÇÃO', [
    'A aplicação usa uma arquitetura orientada a componentes. App.tsx é o ponto de entrada e conecta o provedor de preferências, o carregamento da sessão e a navegação. As telas ficam separadas por fluxo em src/screens. Serviços externos e o cliente Supabase ficam em src/lib. Tipos compartilhados ficam em src/types.',
    '4.1 Organização do código-fonte',
    'src/screens/home: tela inicial, eventos, quiz e conteúdo educativo.',
    'src/screens/map: mapa nativo e mapa web, cadastro de eventos e locais externos.',
    'src/screens/profile: perfil, edição da conta, foto e logout.',
    'src/screens/auth: cadastro, login e busca de endereço por CEP.',
    'src/screens/notifications: leitura e marcação de notificações.',
    'src/screens/settings: modal de preferências de tema, idioma, cor e tamanho do texto.',
    'src/context: estado global das preferências.',
    'src/data: dados demonstrativos usados como conteúdo inicial da tela inicial.',
    'src/lib: cliente Supabase e carregamento de locais externos.',
    'src/types: contratos TypeScript para eventos, usuários e locais.',
    'App.tsx: entrada, sessão e navegação principal.',
    'app.json: nome, ícone, plataformas e configuração do Expo.',
    'supabase/schema.sql: tabelas, funções, políticas e buckets do banco.'
  ]],
  ['5. BANCO DE DADOS', [
    '5.1 SGBD e finalidade',
    'O sistema utiliza PostgreSQL por meio do Supabase. O banco armazena dados estruturados e o Supabase disponibiliza uma API para o aplicativo consultar e atualizar esses registros. O Storage é utilizado para arquivos de imagem.',
    '5.2 Modelagem de dados',
    'profiles: dados do usuário, como nome, nascimento, endereço, bio, Instagram, avatar_url e total_points.',
    'events: eventos ambientais, criador, descrição, data, duração, imagem, endereço, latitude, longitude, categoria e pontuação.',
    'participations: relação entre usuário e evento, situação da participação, comprovante e data de conclusão.',
    'follows: relação entre quem segue e quem é seguido.',
    'notifications: avisos para usuários sobre eventos e novos seguidores.',
    '5.2.1 Representação do modelo de dados',
    'Um perfil pode criar vários eventos. Um usuário pode participar de vários eventos, e cada evento pode receber vários participantes; essa relação é representada por participations. Perfis também podem se relacionar por follows. Notifications referencia o destinatário, o autor da ação e, quando aplicável, o evento.',
    '5.3 Estrutura geral dos dados',
    'A autenticação é mantida pelo auth.users do Supabase. O trigger handle_new_user cria automaticamente um registro correspondente em profiles. As políticas RLS permitem que cada pessoa atualize o próprio perfil, leia suas notificações e gerencie seus próprios relacionamentos. O Storage possui buckets event-images e profile-images.'
  ]],
  ['6. INTEGRAÇÃO ENTRE OS COMPONENTES DA APLICAÇÃO', [
    'O fluxo começa em App.tsx, que consulta a sessão atual no Supabase. Se existir uma sessão, o perfil é carregado e a navegação mostra as telas autenticadas. As telas chamam funções do cliente criado em src/lib/supabase.ts. O contexto AppSettingsContext distribui tema, idioma, escala de texto e cor para todas as telas.',
    'Ao cadastrar um evento, MapScreen escolhe a imagem, envia o arquivo para o Storage, recebe uma URL pública e grava o evento no banco. Ao trocar a foto de perfil, ProfileScreen salva profile-images/<id>/avatar.jpg e atualiza profiles.avatar_url.',
    '6.1 Integração com API pública ou serviço externo',
    'O mapa consulta o OpenStreetMap por meio do serviço Overpass, usando o Rio de Janeiro como região de busca. Em linguagem simples, a aplicação procura quatro tipos de lugar: pontos de coleta e reciclagem; estações de descarte; locais de compostagem; e viveiros, floriculturas ou lojas que vendem e distribuem plantas. O aplicativo aceita somente locais que possuem nome ou responsável identificado, evitando mostrar áreas genéricas sem utilidade prática. Depois da resposta, cada local é convertido para o formato interno do aplicativo e exibido como ponto de coleta ou ponto de plantas. O Google Places é uma fonte opcional que pode complementar esses resultados quando a chave pública estiver configurada. No cadastro por CEP, o ViaCEP encontra o endereço e o Nominatim converte esse endereço em coordenadas para posicionar o evento no mapa.'
  ]],
  ['7. PRINCIPAIS TELAS E FLUXOS DO SISTEMA', [
    'Tela inicial: apresenta saudação, busca, filtros, eventos, quiz e conteúdo educativo.',
    'Tela de autenticação: alterna entre criar conta e entrar, valida campos e busca endereço por CEP.',
    'Tela de mapa: mostra categorias de locais, eventos do app, detalhes do ponto e cadastro de novos eventos.',
    'Tela de perfil: mostra avatar, pontos, ações, bio, Instagram, histórico e comprovante.',
    'Tela de configurações: altera preferências e oferece logout pelo menu do perfil.',
    'Tela de notificações: lista avisos, indica itens não lidos e marca a notificação ao tocar.',
    '7.1 Fluxo principal de utilização',
    'O visitante abre o app, consulta eventos e pode acessar Conta. Depois do cadastro ou login, a sessão é mantida pelo Supabase. O usuário pode explorar o mapa, abrir um local, participar de um evento, cadastrar uma ação própria, atualizar seu perfil e acompanhar notificações. Ao sair, a sessão é encerrada e a navegação volta ao fluxo de visitante.'
  ]],
  ['8. DESCRIÇÃO GERAL DA SOLUÇÃO IMPLEMENTADA', [
    'O EcoAção combina descoberta, participação e registro. A descoberta acontece na tela inicial e no mapa. A participação é representada pelo cadastro em eventos e pelo envio de comprovante. O registro aparece no perfil por meio de pontos, histórico e dados pessoais. A solução também oferece educação ambiental com quiz e conteúdo externo.',
    'A implementação foi organizada para que a mesma base funcione em plataformas diferentes. O arquivo MapScreen.web.tsx oferece uma apresentação adequada para navegador, enquanto MapScreen.tsx utiliza react-native-maps em dispositivos nativos. A separação por telas facilita manutenção e evolução do sistema.'
  ]],
  ['9. CONSIDERAÇÕES FINAIS', [
    'O desenvolvimento do EcoAção resultou em um MVP capaz de centralizar eventos e locais ambientais, apoiar a participação dos usuários e guardar seus dados em uma solução online. A organização por componentes, tipos e serviços permite continuar o projeto sem concentrar toda a lógica em um único arquivo.',
    'Como evolução, recomenda-se implementar validação administrativa de comprovantes, filtros por distância, testes automatizados, painel de gestão, cache de locais externos e uma política de atualização periódica das informações ambientais.'
  ]],
  ['10. REFERÊNCIAS', [
    'EXPO. Expo Documentation. Disponível em: https://docs.expo.dev/versions/v57.0.0/. Acesso em: 13 set. 2026.',
    'META. React Native Documentation. Disponível em: https://reactnative.dev/docs/getting-started. Acesso em: 13 set. 2026.',
    'TYPESCRIPT. TypeScript Handbook. Disponível em: https://www.typescriptlang.org/docs/handbook/intro.html. Acesso em: 13 set. 2026.',
    'SUPABASE. Supabase Documentation. Disponível em: https://supabase.com/docs. Acesso em: 13 set. 2026.',
    'OPENSTREETMAP. OpenStreetMap Wiki. Disponível em: https://wiki.openstreetmap.org/. Acesso em: 13 set. 2026.',
    'VIACEP. Webservice de consulta de CEP. Disponível em: https://viacep.com.br/. Acesso em: 13 set. 2026.'
  ]]
];

function wrap(text, font, size, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) line = candidate;
    else { if (line) lines.push(line); line = word; }
  }
  if (line) lines.push(line);
  return lines;
}

const tables = {
  requirements: {
    title: 'Quadro 1 – Especificação de requisitos',
    headers: ['ID', 'Tipo', 'Requisito', 'Descrição'],
    widths: [42, 58, 142, 237],
    rows: [
      ['RF01', 'Funcional', 'Criar conta', 'Permitir o cadastro com nome, nascimento, CEP, endereço, e-mail e senha.'],
      ['RF02', 'Funcional', 'Autenticar usuário', 'Permitir entrar e sair da conta usando o Supabase Auth.'],
      ['RF03', 'Funcional', 'Consultar eventos', 'Permitir pesquisar e filtrar eventos ambientais.'],
      ['RF04', 'Funcional', 'Consultar locais', 'Exibir coleta, reciclagem, compostagem e locais de plantas no mapa.'],
      ['RF05', 'Funcional', 'Cadastrar evento', 'Permitir criar evento com foto, endereço, coordenadas e duração.'],
      ['RF06', 'Funcional', 'Participar de evento', 'Registrar a inscrição do usuário em um evento armazenado no banco.'],
      ['RF07', 'Funcional', 'Editar perfil', 'Permitir alterar dados pessoais, bio, Instagram e foto.'],
      ['RF08', 'Funcional', 'Notificações', 'Exibir avisos de novos eventos e seguidores.'],
      ['RF09', 'Funcional', 'Quiz', 'Apresentar perguntas de sustentabilidade e atribuir pontos.'],
      ['RF10', 'Funcional', 'Preferências', 'Permitir tema, idioma, escala de texto e cor de destaque.'],
      ['RNF01', 'Não funcional', 'Usabilidade', 'Manter navegação e padrões visuais consistentes.'],
      ['RNF02', 'Não funcional', 'Compatibilidade', 'Executar com Expo em Android, iOS e web.'],
      ['RNF03', 'Não funcional', 'Segurança', 'Aplicar autenticação, Storage e políticas RLS do Supabase.'],
      ['RNF04', 'Não funcional', 'Persistência', 'Manter sessão, perfil, eventos e imagens após reabrir o app.'],
    ]
  },
  businessRules: {
    title: 'Quadro 2 – Principais regras de negócio',
    headers: ['ID', 'Regra', 'Descrição'],
    widths: [42, 135, 302],
    rows: [
      ['RN01', 'Autenticação', 'Somente usuários autenticados podem criar ou excluir eventos e realizar inscrições.'],
      ['RN02', 'Propriedade do evento', 'O usuário só pode excluir um evento quando seu id for igual ao valor de created_by.'],
      ['RN03', 'Inscrição única', 'A combinação user_id e event_id é única; o mesmo usuário não se inscreve duas vezes no mesmo evento.'],
      ['RN04', 'Expiração', 'Participações de eventos encerrados são removidas pela função cleanup_expired_participations e pelo agendamento do banco.'],
      ['RN05', 'Perfil próprio', 'Cada usuário só pode atualizar o próprio perfil e consultar suas próprias notificações, conforme as políticas RLS.'],
      ['RN06', 'Relacionamento', 'Um usuário não pode seguir a si mesmo; a tabela follows possui essa restrição.'],
      ['RN07', 'Notificações', 'A criação de evento avisa os demais perfis e a criação de follow avisa o perfil seguido.'],
      ['RN08', 'Foto de perfil', 'A imagem é salva em profile-images/<id>/avatar.jpg e sua URL é registrada em profiles.avatar_url.'],
      ['RN09', 'Comprovante', 'A foto escolhida como comprovante ainda fica apenas no estado local da tela; não há persistência no MVP.'],
      ['RN10', 'Locais externos', 'O mapa filtra locais para coleta, reciclagem, compostagem e venda/distribuição de plantas.'],
      ['RN11', 'Preferências', 'Tema, idioma, tamanho do texto e cor são salvos localmente pelo AsyncStorage.'],
    ]
  },
  features: {
    title: 'Quadro 2 – Funcionalidades do sistema',
    headers: ['Módulo', 'Funcionalidade', 'Arquivo principal', 'Resultado'],
    widths: [95, 160, 120, 104],
    rows: [
      ['Início', 'Eventos, busca e quiz', 'home/HomeScreen.tsx', 'Descoberta e educação'],
      ['Mapa', 'Locais e eventos', 'map/MapScreen.tsx', 'Consulta geográfica'],
      ['Conta', 'Cadastro e login', 'auth/AuthScreen.tsx', 'Acesso autenticado'],
      ['Perfil', 'Dados e avatar', 'profile/ProfileScreen.tsx', 'Conta persistente'],
      ['Configuração', 'Tema e acessibilidade', 'settings/SettingsModal.tsx', 'Uso personalizado'],
      ['Notificações', 'Avisos e leitura', 'notifications/NotificationsScreen.tsx', 'Acompanhamento'],
    ]
  },
  technologies: {
    title: 'Quadro 3 – Tecnologias e finalidades',
    headers: ['Tecnologia', 'Finalidade no EcoAção', 'Onde aparece'],
    widths: [130, 250, 99],
    rows: [
      ['React Native', 'Construir componentes de interface para celular.', 'src/screens'],
      ['Expo SDK 57', 'Executar, testar e acessar recursos do dispositivo.', 'package.json'],
      ['TypeScript', 'Conferir tipos e reduzir erros durante a compilação.', '*.ts, *.tsx'],
      ['Supabase', 'Autenticação, PostgreSQL, API e Storage.', 'src/lib, supabase'],
      ['AsyncStorage', 'Persistir sessão e preferências locais.', 'src/lib, context'],
      ['OpenStreetMap', 'Buscar locais identificados de coleta e plantas.', 'externalPlaces.ts'],
    ]
  },
  database: {
    title: 'Quadro 4 – Estrutura do banco de dados',
    headers: ['Tabela/bucket', 'Finalidade', 'Principais dados'],
    widths: [130, 220, 129],
    rows: [
      ['profiles', 'Perfil do usuário', 'name, bio, avatar_url, points'],
      ['events', 'Eventos ambientais', 'title, location, coordinates, image'],
      ['participations', 'Inscrições', 'user_id, event_id, status'],
      ['follows', 'Relacionamentos', 'follower_id, following_id'],
      ['notifications', 'Avisos do sistema', 'recipient_id, actor_id, event_id'],
      ['profile-images', 'Fotos de perfil', '<id>/avatar.jpg'],
      ['event-images', 'Fotos de eventos', '<id>/<arquivo>'],
    ]
  },
  screens: {
    title: 'Quadro 5 – Telas e fluxos',
    headers: ['Tela', 'Acesso', 'Ações principais', 'Arquivo'],
    widths: [105, 85, 190, 99],
    rows: [
      ['Início', 'Público/logado', 'Buscar eventos, quiz e guias.', 'HomeScreen.tsx'],
      ['Mapa', 'Público/logado', 'Ver locais, detalhes e cadastrar evento.', 'MapScreen.tsx'],
      ['Conta', 'Público', 'Criar conta ou entrar.', 'AuthScreen.tsx'],
      ['Perfil', 'Logado', 'Editar dados, avatar e sair.', 'ProfileScreen.tsx'],
      ['Notificações', 'Logado', 'Ler e marcar avisos.', 'NotificationsScreen.tsx'],
      ['Configurações', 'Logado', 'Tema, idioma e acessibilidade.', 'SettingsModal.tsx'],
    ]
  }
};

(async () => {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const italic = await pdf.embedFont(StandardFonts.HelveticaOblique);
  const width = 595;
  const height = 842;
  const maxWidth = width - margin * 2;
  let page;
  let y;

  function newPage() {
    page = pdf.addPage([width, height]);
    y = height - 62;
    page.drawText('ECOAÇÃO · DOCUMENTAÇÃO TÉCNICA', { x: margin, y: 28, size: 8, font: regular, color: rgb(.42, .47, .44) });
    page.drawText(String(pdf.getPageCount()).padStart(2, '0'), { x: width - margin - 16, y: 28, size: 8, font: regular, color: rgb(.42, .47, .44) });
  }
  function ensure(space = 30) { if (y < 58 + space) newPage(); }
  function paragraph(text, options = {}) {
    const size = options.size ?? 10.5;
    const font = options.font ?? regular;
    const color = options.color ?? rgb(.18, .22, .19);
    const gap = options.gap ?? 8;
    const lines = wrap(text, font, size, maxWidth);
    ensure(lines.length * (size + 4) + gap);
    for (const line of lines) { page.drawText(line, { x: margin, y, size, font, color }); y -= size + 4; }
    y -= gap;
  }
  function drawTable(table) {
    const x = margin;
    const fontSize = 7.4;
    const lineHeight = 9;
    function drawRow(cells, header = false) {
      const wrapped = cells.map((cell, index) => wrap(String(cell), header ? bold : regular, fontSize, table.widths[index] - 10));
      const rowHeight = Math.max(24, ...wrapped.map((lines) => lines.length * lineHeight + 10));
      ensure(rowHeight + 20);
      let currentX = x;
      cells.forEach((_, index) => {
        page.drawRectangle({ x: currentX, y: y - rowHeight + 5, width: table.widths[index], height: rowHeight, borderWidth: .5, borderColor: rgb(.65, .72, .67), color: header ? rgb(.85, .92, .85) : rgb(1, 1, 1) });
        wrapped[index].forEach((line, lineIndex) => page.drawText(line, { x: currentX + 5, y: y - 7 - lineIndex * lineHeight, size: fontSize, font: header ? bold : regular, color: rgb(.15, .2, .17) }));
        currentX += table.widths[index];
      });
      y -= rowHeight;
    }
    ensure(45);
    page.drawText(table.title, { x, y, size: 10.5, font: bold, color: rgb(.1, .3, .2) });
    y -= 18;
    drawRow(table.headers, true);
    table.rows.forEach((row) => drawRow(row));
    y -= 8;
    page.drawText('Fonte: Elaborado pelos autores (2026).', { x, y, size: 7.5, font: italic, color: rgb(.35, .4, .37) });
    y -= 20;
  }

  newPage();
  y = 500;
  page.drawText('CENTRO UNIVERSITÁRIO AUGUSTO MOTTA', { x: margin, y, size: 13, font: bold, color: rgb(.1, .3, .2) });
  page.drawText('UNISUAM', { x: margin, y: y - 22, size: 11, font: regular, color: rgb(.3, .35, .32) });
  page.drawText('CURSO DE ANÁLISE E DESENVOLVIMENTO DE SISTEMAS', { x: margin, y: y - 70, size: 10, font: regular, color: rgb(.3, .35, .32) });
  page.drawText('ECOAÇÃO', { x: margin, y: y - 145, size: 34, font: bold, color: rgb(.1, .4, .24) });
  page.drawText('DOCUMENTAÇÃO TÉCNICA DO PROJETO DE SOFTWARE', { x: margin, y: y - 180, size: 13, font: bold, color: rgb(.15, .18, .16) });
  paragraph('Alunos: ________________________________________________\n\n________________________________________________________\n\n________________________________________________________', { size: 10, gap: 4 });
  page.drawText('Disciplina: Projeto Mobile', { x: margin, y: 125, size: 10, font: regular, color: rgb(.25, .3, .27) });
  page.drawText('Rio de Janeiro, 2026', { x: margin, y: 82, size: 10, font: regular, color: rgb(.25, .3, .27) });

  newPage();
  page.drawText('ECOAÇÃO', { x: margin, y: 560, size: 25, font: bold, color: rgb(.1, .4, .24) });
  page.drawText('DOCUMENTAÇÃO TÉCNICA DO PROJETO DE SOFTWARE', { x: margin, y: 525, size: 12, font: bold });
  paragraph('Documentação técnica apresentada à disciplina Projeto Mobile, do Curso de Análise e Desenvolvimento de Sistemas da UNISUAM, como parte dos requisitos de avaliação do projeto.', { size: 11, gap: 20 });
  paragraph('Professora orientadora: Profª Kellen Nery', { size: 10 });
  page.drawText('Rio de Janeiro, 2026', { x: margin, y: 82, size: 10, font: regular });

  newPage();
  page.drawText('SUMÁRIO', { x: margin, y, size: 18, font: bold, color: rgb(.1, .4, .24) }); y -= 35;
  const toc = sections.map(([title]) => title);
  toc.forEach((title, index) => { paragraph(`${index + 1}. ${title}`, { size: 10, gap: 2 }); });

  for (const [title, paragraphs] of sections) {
    newPage();
    page.drawText(title, { x: margin, y, size: 17, font: bold, color: rgb(.1, .4, .24) });
    y -= 32;
    if (title.startsWith('2. REQUISITOS')) drawTable(tables.requirements);
    if (title.startsWith('3. TECNOLOGIAS')) drawTable(tables.technologies);
    if (title.startsWith('7. PRINCIPAIS')) drawTable(tables.screens);
    if (title.startsWith('8. DESCRIÇÃO')) drawTable(tables.features);
    for (const text of paragraphs) {
      if (/^\d+(\.\d+)*\s/.test(text)) {
        paragraph(text, { size: 12, font: bold, color: rgb(.1, .3, .2), gap: 9 });
        if (text === '2.3 Principais regras de negócio') drawTable(tables.businessRules);
        if (text === '5.3 Estrutura geral dos dados') drawTable(tables.database);
      }
      else paragraph(text, { size: 10.2, gap: 9 });
    }
  }

  fs.writeFileSync(output, await pdf.save());
  console.log(`Generated ${output}`);
})();
