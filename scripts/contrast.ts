/**
 * Contraste WCAG dos pares texto/fundo do tema, nos esquemas claro e escuro.
 * Lê os tokens direto do CSS e resolve o subconjunto que o tema usa: var(), light-dark(),
 * color-mix() e contrast-color(). Rodar: `bun scripts/contrast.ts` (sai com erro se algum par reprovar).
 */
import Color from 'colorjs.io';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export type Scheme = 'light' | 'dark';
type Tokens = Record<string, string>;
export interface ContrastPair {
  name: string;
  foreground: string;
  background: string;
  minRatio: number;
  /** Tokens locais do par, que valem por cima dos do tema (ex.: a cor de cada tag). */
  tokens?: Tokens;
}
export interface ContrastResult extends ContrastPair {
  scheme: Scheme;
  ratio: number;
}

/** WCAG 1.4.3 (texto normal) e 1.4.11 (ícones e limites de componentes). */
const TEXT_RATIO = 4.5;
const NON_TEXT_RATIO = 3;
const WHITE = new Color('white');
const BLACK = new Color('black');

const THEME_CSS = readProjectFile('../src/style/theme.css');
const TAG_COMPONENT = readProjectFile('../src/app/shared/tag.ng.ts');

function readProjectFile(relativePath: string) {
  return readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf-8');
}

function parseTokens(css: string): Tokens {
  return Object.fromEntries([...css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

/** Cores por tag: a padrão (`:host`) e as das classes `.nome { --tag-color: ... }`. */
function parseTagColors(source: string): Record<string, string> {
  const [, defaultColor] = source.match(/:host\s*\{\s*--tag-color:\s*([^;]+);/) ?? [];
  const tags = [...source.matchAll(/\.([\w-]+)\s*\{\s*--tag-color:\s*([^;]+);/g)];
  return { default: defaultColor.trim(), ...Object.fromEntries(tags.map(([, tag, color]) => [tag, color.trim()])) };
}

/** Separa os argumentos de uma função CSS pelas vírgulas de primeiro nível. */
function splitArguments(body: string) {
  const args: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of body) {
    if (char === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
      continue;
    }
    if (char === '(') depth++;
    if (char === ')') depth--;
    current += char;
  }
  return [...args, current.trim()];
}

/** color-mix(in <espaço>, A [p%], B [q%]): sem porcentagens, metade de cada; com uma só, a outra completa 100%. */
function mixColors(args: string[], resolve: (expression: string) => Color) {
  const [interpolation, ...stops] = args;
  const space = interpolation.replace(/^in\s+/, '');
  const [first, second] = stops.map((stop) => {
    const match = stop.match(/^(.*?)\s+([\d.]+)%$/);
    return match ? { color: resolve(match[1]), weight: Number(match[2]) } : { color: resolve(stop), weight: undefined };
  });
  const firstWeight = first.weight ?? 100 - (second.weight ?? 50);
  const secondWeight = second.weight ?? 100 - firstWeight;
  if (firstWeight + secondWeight !== 100) throw new Error(`color-mix com soma diferente de 100%: ${args.join(', ')}`);
  return Color.mix(first.color, second.color, secondWeight / 100, { space, outputSpace: 'srgb' }) as Color;
}

/** Igual ao contrast-color() do navegador: branco ou preto, o que contrastar mais com a cor. */
function pickContrastColor(color: Color) {
  return color.contrast(WHITE, 'WCAG21') >= color.contrast(BLACK, 'WCAG21') ? WHITE : BLACK;
}

function resolveColor(expression: string, tokens: Tokens, scheme: Scheme): Color {
  const resolve = (inner: string) => resolveColor(inner, tokens, scheme);
  const call = expression.trim().match(/^([\w-]+)\((.*)\)$/s);
  switch (call?.[1]) {
    case 'var': {
      const value = tokens[call[2].trim()];
      if (!value) throw new Error(`Token não definido: ${call[2]}`);
      return resolve(value);
    }
    case 'light-dark': {
      const [light, dark] = splitArguments(call[2]);
      return resolve(scheme === 'light' ? light : dark);
    }
    case 'contrast-color':
      return pickContrastColor(resolve(call[2]));
    case 'color-mix':
      return mixColors(splitArguments(call[2]), resolve);
    default:
      return new Color(expression.trim());
  }
}

/** Pares que aparecem de fato na interface (texto ou ícone sobre o fundo onde ele é desenhado). */
export function getContrastPairs(): ContrastPair[] {
  const tagTokens = parseTokens(TAG_COMPONENT);
  const tagPairs = Object.entries(parseTagColors(TAG_COMPONENT)).flatMap(([tag, color]) => {
    const tokens = { ...tagTokens, '--tag-color': color };
    return [
      {
        name: `tag ${tag}`,
        foreground: 'var(--tag-text-color)',
        background: 'var(--tag-background-color)',
        minRatio: TEXT_RATIO,
        tokens,
      },
      {
        name: `tag ${tag} (hover)`,
        foreground: 'contrast-color(var(--tag-color))',
        background: 'var(--tag-color)',
        minRatio: TEXT_RATIO,
        tokens,
      },
    ];
  });
  return [
    { name: 'texto no papel', foreground: 'var(--text-color)', background: 'var(--paper-color)', minRatio: TEXT_RATIO },
    { name: 'texto secundário no papel', foreground: 'var(--text-color-alt)', background: 'var(--paper-color)', minRatio: TEXT_RATIO },
    { name: 'link no papel', foreground: 'var(--primary-color)', background: 'var(--paper-color)', minRatio: TEXT_RATIO },
    { name: 'anel de foco no fundo', foreground: 'var(--primary-color)', background: 'var(--background-color)', minRatio: NON_TEXT_RATIO },
    { name: 'linguagem do bloco de código', foreground: 'var(--text-color-alt)', background: 'var(--background-color)', minRatio: TEXT_RATIO },
    {
      name: 'botão copiar (hover)',
      foreground: 'var(--primary-color)',
      background: 'color-mix(in srgb, var(--primary-color), var(--paper-color) 95%)',
      minRatio: NON_TEXT_RATIO,
    },
    ...tagPairs,
  ];
}

export function measureContrast(scheme: Scheme): ContrastResult[] {
  const themeTokens = parseTokens(THEME_CSS);
  return getContrastPairs().map((pair) => {
    const tokens = { ...themeTokens, ...pair.tokens };
    const foreground = resolveColor(pair.foreground, tokens, scheme);
    const background = resolveColor(pair.background, tokens, scheme);
    return { ...pair, scheme, ratio: background.contrast(foreground, 'WCAG21') };
  });
}

if (import.meta.main) {
  const results = (['light', 'dark'] as const).flatMap(measureContrast);
  console.table(
    results.map(({ scheme, name, ratio, minRatio }) => ({
      esquema: scheme,
      par: name,
      contraste: ratio.toFixed(2),
      mínimo: minRatio,
      ok: ratio >= minRatio ? '✓' : '✗',
    })),
  );
  if (results.some(({ ratio, minRatio }) => ratio < minRatio)) process.exit(1);
}
