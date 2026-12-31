import type { Scheme } from '../scripts/contrast.ts';

/**
 * Temas do Shiki por esquema; a página escolhe um com light-dark() (src/style/theme.css).
 * scripts/contrast.ts mede cada cor que eles geram nos posts contra o fundo do bloco de código.
 */
export const CODE_THEMES: Record<Scheme, string> = {
  light: 'github-light-high-contrast',
  dark: 'github-dark-default',
};

/** Cores dos temas trocadas para atingir 4.5:1 sobre --code-background-color (o cinza dos comentários dava 4.01). */
export const CODE_COLOR_REPLACEMENTS: Record<string, Record<string, string>> = {
  [CODE_THEMES.light]: { '#66707b': '#58626c' },
};
