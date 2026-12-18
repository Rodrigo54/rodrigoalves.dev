/**
 * Gera as faces de fallback com métricas ajustadas (size-adjust, ascent/descent/line-gap-override)
 * para cada fonte do tema, para a troca fallback → web font não mexer no layout.
 * Lê as métricas dos .woff2 em src/assets/fonts e das fontes de sistema (precisa delas instaladas;
 * no Windows ficam em C:/Windows/Fonts). Rodar: `bun scripts/font-fallbacks.ts` e colar a saída no fonts.css.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

interface Metrics {
  unitsPerEm: number;
  ascender: number;
  descender: number;
  lineGap: number;
  /** Largura média (em em) ponderada pela frequência dos caracteres nos posts. */
  averageWidth: number;
}
interface FallbackFamily {
  webFont: { family: string; file: string };
  fallback: { family: string; file: string; localNames: Record<'regular' | 'bold' | 'italic' | 'boldItalic', string> };
}

const FONTS_DIR = new URL('../src/assets/fonts/', import.meta.url);
const CONTENT_DIR = new URL('../src/content/', import.meta.url);
const SYSTEM_FONTS_DIR = 'C:/Windows/Fonts/';

const FAMILIES: FallbackFamily[] = [
  {
    webFont: { family: 'Merriweather', file: 'merriweather-latin.woff2' },
    fallback: {
      family: 'Georgia',
      file: 'georgia.ttf',
      localNames: {
        regular: 'Georgia',
        bold: 'Georgia Bold',
        italic: 'Georgia Italic',
        boldItalic: 'Georgia Bold Italic',
      },
    },
  },
  {
    webFont: { family: 'Open Sans', file: 'open-sans-latin.woff2' },
    fallback: {
      family: 'Arial',
      file: 'arial.ttf',
      localNames: { regular: 'Arial', bold: 'Arial Bold', italic: 'Arial Italic', boldItalic: 'Arial Bold Italic' },
    },
  },
  {
    webFont: { family: 'Fira Code', file: 'fira-code-latin.woff2' },
    fallback: {
      family: 'Courier New',
      file: 'cour.ttf',
      localNames: {
        regular: 'Courier New',
        bold: 'Courier New Bold',
        italic: 'Courier New Italic',
        boldItalic: 'Courier New Bold Italic',
      },
    },
  },
];

/** Tags conhecidas do WOFF2 (índice nos 6 bits baixos do flag), até as tabelas que interessam aqui. */
const WOFF2_KNOWN_TAGS = [
  'cmap',
  'head',
  'hhea',
  'hmtx',
  'maxp',
  'name',
  'OS/2',
  'post',
  'cvt ',
  'fpgm',
  'glyf',
  'loca',
];
const WOFF2_CUSTOM_TAG = 63;

function readBase128(view: DataView, offset: number) {
  let value = 0;
  let cursor = offset;
  for (;;) {
    const byte = view.getUint8(cursor++);
    value = value * 128 + (byte & 0x7f);
    if (!(byte & 0x80)) return { value, next: cursor };
  }
}

/** Tabelas não transformadas de um WOFF2 (head, hhea e OS/2 nunca são transformadas). */
function readWoff2Tables(buffer: Buffer) {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const numTables = view.getUint16(12);
  let cursor = 48;
  const entries: { tag: string; length: number }[] = [];
  for (let index = 0; index < numTables; index++) {
    const flags = view.getUint8(cursor++);
    const tagIndex = flags & 0x3f;
    let tag = WOFF2_KNOWN_TAGS[tagIndex] ?? `#${tagIndex}`;
    if (tagIndex === WOFF2_CUSTOM_TAG) {
      tag = buffer.toString('latin1', cursor, cursor + 4);
      cursor += 4;
    }
    const original = readBase128(view, cursor);
    cursor = original.next;
    const transformVersion = flags >> 6;
    const isTransformed = tag === 'glyf' || tag === 'loca' ? transformVersion === 0 : transformVersion !== 0;
    let length = original.value;
    if (isTransformed) {
      const transformed = readBase128(view, cursor);
      cursor = transformed.next;
      length = transformed.value;
    }
    entries.push({ tag, length });
  }
  const totalCompressedSize = view.getUint32(20);
  const data = brotliDecompressSync(buffer.subarray(cursor, cursor + totalCompressedSize));
  const tables = new Map<string, DataView>();
  let offset = 0;
  for (const { tag, length } of entries) {
    tables.set(tag, new DataView(data.buffer, data.byteOffset + offset, length));
    offset += length; // no fluxo descomprimido do WOFF2 as tabelas vêm coladas, sem alinhamento
  }
  return tables;
}

function readSfntTables(buffer: Buffer) {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const tables = new Map<string, DataView>();
  for (let index = 0; index < view.getUint16(4); index++) {
    const record = 12 + index * 16;
    const tag = buffer.toString('latin1', record, record + 4);
    tables.set(
      tag,
      new DataView(buffer.buffer, buffer.byteOffset + view.getUint32(record + 8), view.getUint32(record + 12)),
    );
  }
  return tables;
}

/** Frequência das letras e do espaço no texto dos posts (a distribuição real do blog). */
function countContentCharacters() {
  const counts = new Map<number, number>();
  for (const file of readdirSync(CONTENT_DIR).filter(name => name.endsWith('.md'))) {
    for (const char of readFileSync(new URL(file, CONTENT_DIR), 'utf-8')) {
      if (!/[\p{L} ]/u.test(char)) continue;
      const codePoint = char.codePointAt(0)!;
      counts.set(codePoint, (counts.get(codePoint) ?? 0) + 1);
    }
  }
  return counts;
}

/** Glifo de um caractere pela subtabela Unicode BMP (formato 4) do cmap; 0 quando a fonte não tem. */
function createGlyphLookup(cmap: DataView) {
  const subtable = Array.from({ length: cmap.getUint16(2) }, (_, index) => 4 + index * 8)
    .filter(record => cmap.getUint16(record) === 3 && cmap.getUint16(record + 2) === 1)
    .map(record => cmap.getUint32(record + 4))[0];
  if (subtable === undefined || cmap.getUint16(subtable) !== 4) throw new Error('cmap sem subtabela formato 4');
  const segments = cmap.getUint16(subtable + 6) / 2;
  const endCodes = subtable + 14;
  const startCodes = endCodes + segments * 2 + 2;
  const idDeltas = startCodes + segments * 2;
  const idRangeOffsets = idDeltas + segments * 2;
  return (codePoint: number) => {
    for (let segment = 0; segment < segments; segment++) {
      if (codePoint > cmap.getUint16(endCodes + segment * 2)) continue;
      const start = cmap.getUint16(startCodes + segment * 2);
      if (codePoint < start) return 0;
      const rangeOffsetAddress = idRangeOffsets + segment * 2;
      const rangeOffset = cmap.getUint16(rangeOffsetAddress);
      const delta = cmap.getInt16(idDeltas + segment * 2);
      if (rangeOffset === 0) return (codePoint + delta) & 0xffff;
      const glyph = cmap.getUint16(rangeOffsetAddress + rangeOffset + (codePoint - start) * 2);
      return glyph === 0 ? 0 : (glyph + delta) & 0xffff;
    }
    return 0;
  };
}

function measureAverageWidth(tables: Map<string, DataView>, characters: Map<number, number>) {
  const hmtx = tables.get('hmtx')!;
  const longMetrics = tables.get('hhea')!.getUint16(34);
  const getGlyph = createGlyphLookup(tables.get('cmap')!);
  let total = 0;
  let count = 0;
  for (const [codePoint, frequency] of characters) {
    const glyph = getGlyph(codePoint);
    if (glyph === 0) continue;
    total += hmtx.getUint16(Math.min(glyph, longMetrics - 1) * 4) * frequency;
    count += frequency;
  }
  return total / count / tables.get('head')!.getUint16(18);
}

function readMetrics(tables: Map<string, DataView>, characters: Map<number, number>): Metrics {
  const hhea = tables.get('hhea')!;
  return {
    unitsPerEm: tables.get('head')!.getUint16(18),
    ascender: hhea.getInt16(4),
    descender: hhea.getInt16(6),
    lineGap: hhea.getInt16(8),
    averageWidth: measureAverageWidth(tables, characters),
  };
}

const toPercent = (value: number) => `${(value * 100).toFixed(2)}%`;

/** Escala o fallback para a largura média da web font e reproduz as métricas verticais dela. */
function buildFallbackFaces({ webFont, fallback }: FallbackFamily, characters: Map<number, number>) {
  const web = readMetrics(readWoff2Tables(readFileSync(new URL(webFont.file, FONTS_DIR))), characters);
  const system = readMetrics(readSfntTables(readFileSync(SYSTEM_FONTS_DIR + fallback.file)), characters);
  const sizeAdjust = web.averageWidth / system.averageWidth;
  const override = (value: number) => toPercent(Math.abs(value) / web.unitsPerEm / sizeAdjust);
  const faces = [
    { local: fallback.localNames.regular, style: 'normal', weight: 'normal' },
    { local: fallback.localNames.bold, style: 'normal', weight: 'bold' },
    { local: fallback.localNames.italic, style: 'italic', weight: 'normal' },
    { local: fallback.localNames.boldItalic, style: 'italic', weight: 'bold' },
  ];
  return faces
    .map(
      ({ local, style, weight }) => `@font-face {
  font-family: '${webFont.family} Fallback';
  src: local('${local}');
  font-style: ${style};
  font-weight: ${weight === 'bold' ? '700' : '300 400'};
  size-adjust: ${toPercent(sizeAdjust)};
  ascent-override: ${override(web.ascender)};
  descent-override: ${override(web.descender)};
  line-gap-override: ${override(web.lineGap)};
}`,
    )
    .join('\n');
}

if (import.meta.main) {
  const characters = countContentCharacters();
  console.log(FAMILIES.map(family => buildFallbackFaces(family, characters)).join('\n'));
}
