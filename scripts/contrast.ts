/**
 * Contraste WCAG dos pares texto/fundo do tema, nos esquemas claro e escuro.
 * Lê os tokens direto do CSS e resolve o subconjunto que o tema usa: var(), light-dark(),
 * color-mix() e contrast-color(). Inclui cada cor que o Shiki gera nos blocos de código dos posts.
 * Rodar: `bun scripts/contrast.ts` (sai com erro se algum par reprovar).
 */
import Color from 'colorjs.io';
import { Lexer, type Token, type Tokens } from 'marked';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bundledLanguages, createHighlighter, type BundledLanguage } from 'shiki';

import { CODE_COLOR_REPLACEMENTS, CODE_THEMES } from '../plugins/shiki-themes.ts';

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
const CONTENT_DIR = resolveProjectPath('../src/content/');

/** Caminho relativo a este arquivo. Sempre via variável: o Vite reescreve `new URL('literal', import.meta.url)`. */
function resolveProjectPath(relativePath: string) {
  return fileURLToPath(new URL(relativePath, import.meta.url));
}

function readProjectFile(relativePath: string) {
  return readFileSync(resolveProjectPath(relativePath), 'utf-8');
}

function parseTokens(css: string): Tokens {
  return Object.fromEntries(
    [...css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
  );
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
  const [first, second] = stops.map(stop => {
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
  const onPaper = (name: string, foreground: string, minRatio = TEXT_RATIO): ContrastPair => ({
    name: `${name} no papel`,
    foreground,
    background: 'var(--paper-color)',
    minRatio,
  });
  // Fora do papel o fundo é um degradê: cada par vale nas duas pontas dele.
  const onBackdrop = (name: string, foreground: string, minRatio = TEXT_RATIO): ContrastPair[] =>
    ['start', 'end'].map(edge => ({
      name: `${name} no fundo (${edge})`,
      foreground,
      background: `var(--backdrop-${edge}-color)`,
      minRatio,
    }));
  return [
    onPaper('texto', 'var(--text-color)'),
    onPaper('texto suave', 'var(--text-color-soft)'),
    onPaper('título e link', 'var(--primary-color)'),
    onPaper('sublinhado do link externo', 'var(--primary-color-soft)', NON_TEXT_RATIO),
    ...onBackdrop('texto', 'var(--text-color)'),
    ...onBackdrop('texto suave dos comentários', 'var(--text-color-backdrop-soft)'),
    ...onBackdrop('anel de foco', 'var(--primary-color)', NON_TEXT_RATIO),
    {
      name: 'texto sobre o azul (item ativo e hover)',
      foreground: 'var(--primary-color-contrast)',
      background: 'var(--primary-color)',
      minRatio: TEXT_RATIO,
    },
    {
      name: 'linguagem do bloco de código',
      foreground: 'var(--text-color-soft)',
      background: 'var(--code-background-color)',
      minRatio: TEXT_RATIO,
    },
    {
      name: 'botão copiar (hover)',
      foreground: 'var(--primary-color)',
      background: 'color-mix(in srgb, var(--primary-color), var(--paper-color) 95%)',
      minRatio: NON_TEXT_RATIO,
    },
    ...tagPairs,
  ];
}

function measurePairs(pairs: ContrastPair[], scheme: Scheme): ContrastResult[] {
  const themeTokens = parseTokens(THEME_CSS);
  return pairs.map(pair => {
    const tokens = { ...themeTokens, ...pair.tokens };
    const foreground = resolveColor(pair.foreground, tokens, scheme);
    const background = resolveColor(pair.background, tokens, scheme);
    return { ...pair, scheme, ratio: background.contrast(foreground, 'WCAG21') };
  });
}

export function measureContrast(scheme: Scheme): ContrastResult[] {
  return measurePairs(getContrastPairs(), scheme);
}

/** Blocos de código dos posts, também os de dentro de listas e citações. */
function readCodeBlocks(): Tokens.Code[] {
  const collect = (token: Token): Token[] => [
    token,
    ...('tokens' in token && token.tokens ? token.tokens.flatMap(collect) : []),
    ...(token.type === 'list' ? (token as Tokens.List).items.flatMap(collect) : []),
  ];
  return readdirSync(CONTENT_DIR)
    .filter(file => file.endsWith('.md'))
    .flatMap(file => new Lexer().lex(readFileSync(CONTENT_DIR + file, 'utf-8')).flatMap(collect))
    .filter((token): token is Tokens.Code => token.type === 'code');
}

/** A linguagem é a primeira palavra da cerca (o resto é o nome do arquivo); sem gramática, vira texto. */
function getBlockLanguage(block: Tokens.Code): BundledLanguage | 'text' {
  const language = block.lang?.split(' ')[0] ?? '';
  return language in bundledLanguages ? (language as BundledLanguage) : 'text';
}

/** Cada cor que o tema do esquema pinta nos blocos de código, como par texto/fundo do bloco. */
export async function getCodeContrastPairs(scheme: Scheme): Promise<ContrastPair[]> {
  const blocks = readCodeBlocks();
  const languages = [...new Set(blocks.map(getBlockLanguage))].filter(language => language !== 'text');
  const theme = CODE_THEMES[scheme];
  const highlighter = await createHighlighter({ themes: [theme], langs: languages });
  const defaultColor = highlighter.getTheme(theme).fg;
  const colors = new Set(
    blocks.flatMap(block =>
      highlighter
        .codeToTokens(block.text, { lang: getBlockLanguage(block), theme, colorReplacements: CODE_COLOR_REPLACEMENTS })
        .tokens.flat()
        .filter(token => token.content.trim())
        .map(token => (token.color ?? defaultColor).toLowerCase()),
    ),
  );
  highlighter.dispose();
  return [...colors].map(color => ({
    name: `código ${theme} ${color}`,
    foreground: color,
    background: 'var(--code-background-color)',
    minRatio: TEXT_RATIO,
  }));
}

export async function measureCodeContrast(scheme: Scheme): Promise<ContrastResult[]> {
  return measurePairs(await getCodeContrastPairs(scheme), scheme);
}

if (import.meta.main) {
  const schemes = ['light', 'dark'] as const;
  const codeResults = await Promise.all(schemes.map(measureCodeContrast));
  const results = [...schemes.flatMap(measureContrast), ...codeResults.flat()];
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
