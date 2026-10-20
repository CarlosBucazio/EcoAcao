const fs = require('node:fs');
const path = require('node:path');

const inputPath = path.join(__dirname, 'GUIA_BANCO.md');
const outputPath = path.join(__dirname, 'guia-banco-ecoacao.pdf');
const source = fs.readFileSync(inputPath, 'utf8').replace(/\r/g, '').split('\n');
const pages = [];
let page;
let cursorY;
let inCodeBlock = false;

const winAnsi = {
  'á': 0xe1, 'à': 0xe0, 'â': 0xe2, 'ã': 0xe3, 'ä': 0xe4,
  'é': 0xe9, 'è': 0xe8, 'ê': 0xea, 'ë': 0xeb,
  'í': 0xed, 'ì': 0xec, 'î': 0xee, 'ï': 0xef,
  'ó': 0xf3, 'ò': 0xf2, 'ô': 0xf4, 'õ': 0xf5, 'ö': 0xf6,
  'ú': 0xfa, 'ù': 0xf9, 'û': 0xfb, 'ü': 0xfc, 'ç': 0xe7,
  'Á': 0xc1, 'À': 0xc0, 'Â': 0xc2, 'Ã': 0xc3, 'Ä': 0xc4,
  'É': 0xc9, 'È': 0xc8, 'Ê': 0xca, 'Ë': 0xcb,
  'Í': 0xcd, 'Ì': 0xcc, 'Î': 0xce, 'Ï': 0xcf,
  'Ó': 0xd3, 'Ò': 0xd2, 'Ô': 0xd4, 'Õ': 0xd5, 'Ö': 0xd6,
  'Ú': 0xda, 'Ù': 0xd9, 'Û': 0xdb, 'Ü': 0xdc, 'Ç': 0xc7,
  'º': 0xba, 'ª': 0xaa, '•': 0x95, '–': 0x96, '—': 0x97,
};

function asciiPdfHex(text) {
  return Array.from(text, (character) => {
    let byte = character.codePointAt(0);
    if (byte > 255) byte = winAnsi[character] ?? 0x3f;
    return byte.toString(16).padStart(2, '0');
  }).join('');
}

function newPage() {
  page = [];
  pages.push(page);
  cursorY = 770;
  page.push('q 0.10 0.36 0.24 rg 0 810 595 32 re f Q');
  drawText('EcoAção  |  Guia do banco de dados', 50, 821, 10, 'F2', '1 1 1');
}

function drawText(text, x, y, size, font = 'F1', color = '0.16 0.20 0.17') {
  page.push(`BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm <${asciiPdfHex(text)}> Tj ET`);
}

function addParagraph(text, options = {}) {
  const { size = 10, font = 'F1', color = '0.16 0.20 0.17', indent = 0, maxChars = 92, leading = 14 } = options;
  const words = text.trim().split(/\s+/);
  let line = '';
  const lines = [];
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  for (const wrappedLine of lines) {
    if (cursorY < 68) newPage();
    drawText(wrappedLine, 50 + indent, cursorY, size, font, color);
    cursorY -= leading;
  }
}

newPage();
for (const rawLine of source) {
  const line = rawLine.trim();
  if (line.startsWith('```')) {
    inCodeBlock = !inCodeBlock;
    cursorY -= 4;
    continue;
  }
  if (!line) {
    cursorY -= 5;
    continue;
  }
  if (line.startsWith('# ')) {
    cursorY -= 6;
    addParagraph(line.slice(2), { size: 23, font: 'F2', color: '0.08 0.25 0.16', maxChars: 50, leading: 29 });
    continue;
  }
  if (line.startsWith('## ')) {
    cursorY -= 5;
    addParagraph(line.slice(3), { size: 15, font: 'F2', color: '0.10 0.36 0.24', maxChars: 65, leading: 19 });
    continue;
  }
  if (line.startsWith('### ')) {
    cursorY -= 2;
    addParagraph(line.slice(4), { size: 11, font: 'F2', color: '0.10 0.36 0.24', maxChars: 85, leading: 15 });
    continue;
  }
  if (inCodeBlock) {
    const diagramLine = line.replace(/[─━]/g, '-').replace(/[│┬┴]/g, '|');
    addParagraph(diagramLine, { size: 8, font: 'F3', color: '0.30 0.35 0.31', indent: 10, maxChars: 100, leading: 11 });
    continue;
  }
  if (line.startsWith('- ')) {
    addParagraph(`• ${line.slice(2).replace(/`/g, '').replace(/\*\*/g, '')}`, { indent: 5, maxChars: 90 });
    continue;
  }
  addParagraph(line.replace(/`/g, '').replace(/\*\*/g, ''), { size: 9.5, maxChars: 100, leading: 13 });
}

for (let index = 0; index < pages.length; index += 1) {
  page = pages[index];
  pages[index].push('q 0.78 0.83 0.79 RG 0.7 w 50 50 m 545 50 l S Q');
  drawText('EcoAção  |  Esquema Supabase', 50, 34, 8, 'F1', '0.40 0.45 0.41');
  drawText(`Página ${index + 1} de ${pages.length}`, 475, 34, 8, 'F1', '0.40 0.45 0.41');
}

const objects = [];
const setObject = (id, value) => { objects[id] = Buffer.isBuffer(value) ? value : Buffer.from(value, 'ascii'); };
setObject(1, '<< /Type /Catalog /Pages 2 0 R >>');
setObject(2, '');
setObject(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
setObject(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
setObject(5, '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');

const pageIds = [];
for (let index = 0; index < pages.length; index += 1) {
  const contentId = 6 + index * 2;
  const pageId = contentId + 1;
  pageIds.push(pageId);
  const stream = Buffer.from(`${pages[index].join('\n')}\n`, 'ascii');
  setObject(contentId, Buffer.concat([
    Buffer.from(`<< /Length ${stream.length} >>\nstream\n`, 'ascii'),
    stream,
    Buffer.from('endstream', 'ascii'),
  ]));
  setObject(pageId, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>`);
}
setObject(2, `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`);

const chunks = [Buffer.from('%PDF-1.4\n%EcoAcao\n', 'ascii')];
const offsets = [0];
let byteLength = chunks[0].length;
for (let id = 1; id < objects.length; id += 1) {
  offsets[id] = byteLength;
  const objectBuffer = Buffer.concat([
    Buffer.from(`${id} 0 obj\n`, 'ascii'),
    objects[id],
    Buffer.from('\nendobj\n', 'ascii'),
  ]);
  chunks.push(objectBuffer);
  byteLength += objectBuffer.length;
}
const xrefOffset = byteLength;
let xref = `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
for (let id = 1; id < objects.length; id += 1) xref += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
const trailer = `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
chunks.push(Buffer.from(xref + trailer, 'ascii'));
fs.writeFileSync(outputPath, Buffer.concat(chunks));
console.log(`PDF criado: ${outputPath} (${pages.length} páginas)`);
