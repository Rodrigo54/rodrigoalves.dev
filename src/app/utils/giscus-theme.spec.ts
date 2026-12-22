import { readFileSync } from 'node:fs';
import { buildGiscusTheme } from '@utils/giscus-theme';
import { describe, expect, it } from 'vitest';

const THEME_CSS = readFileSync('src/style/theme.css', 'utf-8');
const DATA_URL_PREFIX = 'data:text/css;charset=utf-8,';

const readThemeToken = (name: string) => THEME_CSS.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1] ?? '';

const decodeTheme = (url: string) => decodeURIComponent(url.slice(DATA_URL_PREFIX.length));

describe('buildGiscusTheme', () => {
  it('leva as cores da paleta ativa para as variáveis do Giscus', () => {
    const css = decodeTheme(buildGiscusTheme('light', { getPropertyValue: readThemeToken }));

    expect(css).toContain(`--primary-color: ${readThemeToken('--primary-color')};`);
    expect(css).toContain('--color-accent-fg: var(--primary-color);');
  });

  it('segue a paleta quando ela muda', () => {
    const css = decodeTheme(buildGiscusTheme('light', { getPropertyValue: () => 'rebeccapurple' }));

    expect(css).toContain('--primary-color: rebeccapurple;');
  });

  it('fixa o esquema escolhido e parte do tema embutido dele', () => {
    const css = decodeTheme(buildGiscusTheme('dark', { getPropertyValue: readThemeToken }));

    expect(css).toContain('color-scheme: dark;');
    expect(css).toContain('https://giscus.app/themes/dark.css');
  });

  it('define todo token que usa, com um valor do theme.css', () => {
    const css = decodeTheme(buildGiscusTheme('light', { getPropertyValue: readThemeToken }));
    const usedTokens = new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map(([, token]) => token));

    for (const token of usedTokens) expect(css).toMatch(new RegExp(`${token}: \\S+`));
  });
});
