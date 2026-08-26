const fs = require('fs');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const inputPath = 'Roteiro_Analise_Inicial_Projeto_Mobile.pdf';
const outputPath = 'Roteiro_Analise_Inicial_Projeto_Mobile_Respondido.pdf';

function wrap(text, maxChars = 95) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > maxChars) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function drawParagraph(page, text, x, y, font, size = 10, color = rgb(0.18, 0.24, 0.2), maxChars = 95) {
  for (const line of wrap(text, maxChars)) {
    page.drawText(line, { x, y, size, font, color });
    y -= size + 4;
  }
  return y - 5;
}

function drawSection(page, number, title, answers, y, fonts) {
  page.drawText(`${number}. ${title}`, { x: 48, y, size: 15, font: fonts.bold, color: rgb(0.1, 0.35, 0.22) });
  y -= 25;
  for (const answer of answers) {
    page.drawText(answer.label, { x: 55, y, size: 10, font: fonts.bold, color: rgb(0.25, 0.32, 0.27) });
    y -= 15;
    y = drawParagraph(page, answer.text, 65, y, fonts.regular);
    if (y < 70) return y;
  }
  return y - 5;
}

(async () => {
  const source = await PDFDocument.load(fs.readFileSync(inputPath));
  const pdf = await PDFDocument.create();
  const copiedPages = await pdf.copyPages(source, source.getPageIndices());
  copiedPages.forEach((page) => pdf.addPage(page));
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fonts = { regular, bold };
  const green = rgb(0.1, 0.35, 0.22);
  const gray = rgb(0.35, 0.4, 0.36);
  let page = pdf.addPage([595, 842]);
  let y = 790;

  page.drawText('ROTEIRO DE TRABALHO - RESPOSTAS', { x: 48, y, size: 17, font: bold, color: green });
  y -= 22;
  page.drawText('Projeto Mobile: EcoAcao', { x: 48, y, size: 11, font: regular, color: gray });
  y -= 32;

  const sections = [
    ['1', 'Identificacao do projeto', [
      { label: 'Nome provisorio:', text: 'EcoAcao.' },
      { label: 'Tema:', text: 'Sustentabilidade, participacao comunitaria, descarte correto de residuos e reflorestamento.' },
      { label: 'Breve descricao:', text: 'Aplicativo mobile que conecta pessoas a eventos de descarte e reflorestamento, pontos adequados para descarte, locais de distribuicao de mudas e conteudos educativos. O usuario pode localizar acoes no mapa, cadastrar eventos, acompanhar pontos e enviar fotos para comprovar sua participacao e solicitar horas complementares.' },
    ]],
    ['2', 'Problema a ser resolvido', [
      { label: 'Problema:', text: 'As pessoas encontram dificuldade para descobrir onde e quando participar de acoes ambientais, onde descartar cada tipo de residuo e onde conseguir mudas para plantio.' },
      { label: 'Relevancia:', text: 'A falta de informacao centralizada reduz a participacao comunitaria, favorece o descarte incorreto e dificulta a continuidade de iniciativas ambientais locais.' },
      { label: 'Pessoas afetadas:', text: 'Moradores, estudantes, organizadores de eventos, cooperativas de reciclagem, viveiros, instituicoes de ensino e o meio ambiente.' },
    ]],
    ['3', 'Publico-alvo', [
      { label: 'Usuarios:', text: 'Pessoas interessadas em sustentabilidade, estudantes que precisam comprovar horas complementares, voluntarios, organizadores de eventos e pontos de descarte ou distribuicao de mudas.' },
      { label: 'Caracteristicas:', text: 'Usuarios de celular, com diferentes niveis de conhecimento ambiental, que precisam de informacoes simples, proximas e praticas.' },
      { label: 'Necessidades:', text: 'Pesquisar acoes, localizar pontos no mapa, consultar guias, participar de eventos, cadastrar iniciativas e acompanhar pontos, participacoes e comprovantes.' },
    ]],
    ['4', 'Objetivo do aplicativo', [
      { label: 'Objetivo geral:', text: 'Facilitar a participacao em acoes sustentaveis e tornar o descarte correto e o reflorestamento mais acessiveis.' },
      { label: 'O que permitira:', text: 'Criar conta, acessar o perfil, pesquisar eventos, filtrar por categoria, consultar o mapa de impacto, ver locais de descarte e mudas, cadastrar eventos, acessar videos educativos, participar de quiz e enviar fotos como comprovante.' },
    ]],
  ];

  for (const [number, title, answers] of sections) {
    y = drawSection(page, number, title, answers, y, fonts);
    if (y < 120) { page = pdf.addPage([595, 842]); y = 790; }
  }

  page = pdf.addPage([595, 842]);
  y = 790;
  y = drawSection(page, '5', 'Escopo inicial', [
    { label: 'Fara parte desta versao:', text: 'Interface Expo Go com navegacao Inicio, Mapa, Perfil e Conta; busca e filtros de eventos; carrossel de eventos; quiz visual; links de videos; mapa com marcadores de eventos, descarte e mudas; cadastro local de evento; cadastro e login demonstrativos; perfil vazio para visitante; bio editavel; pontos, participacoes e envio de foto como comprovante.' },
    { label: 'Nao fara parte desta versao:', text: 'Backend em producao, banco de dados remoto, autenticacao real, sincronizacao entre dispositivos, geolocalizacao de eventos reais, moderacao administrativa, validacao automatica de fotos, emissao oficial de certificado e integracao direta com sistemas das faculdades.' },
    { label: 'Prioridade:', text: 'Validar a experiencia principal no Expo Go com dados mockados. Em uma proxima etapa, conectar API, autenticacao e fluxo institucional de aprovacao das horas.' },
  ], y, fonts);
  y -= 5;
  y = drawSection(page, '6', 'Funcionalidades principais', [
    { label: 'F01 - Cadastro:', text: 'Permitir que o usuario informe nome, data de nascimento, CEP, e-mail e senha.' },
    { label: 'F02 - Login:', text: 'Permitir acesso demonstrativo usando e-mail e senha.' },
    { label: 'F03 - Perfil:', text: 'Exibir perfil vazio para visitante e dados da pessoa apos autenticacao, com bio, pontos, participacoes e horas.' },
    { label: 'F04 - Busca e filtros:', text: 'Pesquisar eventos e filtrar por reflorestamento, descarte e compostagem.' },
    { label: 'F05 - Eventos:', text: 'Exibir eventos disponiveis com data, categoria, local, pontos e horas.' },
    { label: 'F06 - Mapa de impacto:', text: 'Exibir marcadores de eventos, pontos de descarte e locais de distribuicao de mudas.' },
    { label: 'F07 - Cadastro de evento:', text: 'Permitir o cadastro local de um novo evento para aparecer no mapa.' },
    { label: 'F08 - Guias e videos:', text: 'Disponibilizar links de conteudos educativos sobre compostagem e separacao de residuos.' },
    { label: 'F09 - Quiz:', text: 'Apresentar um desafio de sustentabilidade com pontuacao prevista.' },
    { label: 'F10 - Comprovante:', text: 'Permitir selecionar uma foto do aparelho e registrar o envio para analise da participacao.' },
  ], y, fonts);

  page.drawText('Observacao: os dados atuais sao mockados para demonstracao do prototipo.', { x: 48, y: 45, size: 9, font: regular, color: gray });
  fs.writeFileSync(outputPath, await pdf.save());
  console.log(`PDF criado: ${outputPath}`);
})();
