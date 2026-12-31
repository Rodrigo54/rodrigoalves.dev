import { Scheme } from '@utils/color-scheme.service';

/** Tema embutido de cada esquema: aparece até o do blog carregar e dá as cores que ele não redefine (ex.: código). */
export const GISCUS_BASE_THEMES: Record<Scheme, string> = {
  dark: 'dark',
  // Paleta clara que também atende quem tem tritanopia.
  light: 'light_tritanopia',
};

/** Tokens do theme.css que o tema usa. O iframe é de outra origem e não herda as variáveis da página. */
const THEME_TOKENS = [
  '--primary-color',
  '--primary-color-contrast',
  '--text-color',
  '--text-color-backdrop-soft',
  '--paper-color',
  '--paper-edge-color',
  '--code-background-color',
];

/** Variáveis do Giscus escritas com os tokens do blog. Os textos suaves também aparecem fora das caixas, no degradê. */
const GISCUS_VARIABLES = `
  --color-fg-default: var(--text-color);
  --color-fg-muted: var(--text-color-backdrop-soft);
  --color-fg-subtle: var(--text-color-backdrop-soft);
  --color-accent-fg: var(--primary-color);
  --color-accent-emphasis: var(--primary-color);
  --color-accent-muted: var(--paper-edge-color);
  --color-accent-subtle: var(--code-background-color);
  --color-success-fg: var(--primary-color);
  --color-canvas-default: var(--paper-color);
  --color-canvas-overlay: var(--paper-color);
  --color-canvas-inset: var(--code-background-color);
  --color-canvas-subtle: var(--code-background-color);
  --color-border-default: var(--paper-edge-color);
  --color-border-muted: var(--paper-edge-color);
  --color-btn-text: var(--text-color);
  --color-btn-bg: var(--code-background-color);
  --color-btn-border: var(--paper-edge-color);
  --color-btn-hover-bg: var(--paper-color);
  --color-btn-hover-border: var(--primary-color);
  --color-btn-primary-text: var(--primary-color-contrast);
  --color-btn-primary-bg: var(--primary-color);
  --color-btn-primary-border: var(--primary-color);
  --color-btn-primary-hover-bg: var(--primary-color);
  --color-btn-primary-hover-border: var(--text-color);
  --color-btn-primary-selected-bg: var(--primary-color);
  --color-btn-primary-disabled-text: var(--text-color);
  --color-btn-primary-disabled-bg: var(--code-background-color);
  --color-btn-primary-disabled-border: var(--paper-edge-color);
  --color-segmented-control-bg: var(--code-background-color);
  --color-segmented-control-button-bg: var(--paper-color);
  --color-segmented-control-button-selected-border: var(--primary-color);
  --color-social-reaction-bg-hover: var(--code-background-color);
  --color-social-reaction-bg-reacted-hover: var(--code-background-color);
`;

/**
 * Tema do Giscus com a paleta ativa da página, como URL `data:` (o widget usa o valor direto no href de um <link>).
 * O valor de cada token vai como está no CSS, com light-dark() e tudo; o color-scheme escolhe o lado.
 */
export function buildGiscusTheme(scheme: Scheme, pageStyles: Pick<CSSStyleDeclaration, 'getPropertyValue'>): string {
  const tokens = THEME_TOKENS.map(token => `${token}: ${pageStyles.getPropertyValue(token).trim()};`).join('\n');
  const css = `@import url('https://giscus.app/themes/${GISCUS_BASE_THEMES[scheme]}.css');
main {
  color-scheme: ${scheme};
  ${tokens}
  ${GISCUS_VARIABLES}
}`;
  return `data:text/css;charset=utf-8,${encodeURIComponent(css)}`;
}
