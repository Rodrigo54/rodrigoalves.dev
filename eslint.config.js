// @ts-check
import css from '@eslint/css';
import angular from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import { MAX_FILE_LINES } from './scripts/max-lines.js';

// Linhas brutas, como o wc -l. Nos .css quem aplica é o scripts/check-css-lines.ts.
const MAX_LINES = { max: MAX_FILE_LINES, skipBlankLines: false, skipComments: false };

const COMPONENT = "Decorator[expression.callee.name='Component']";

const inlineOnly = {
  selector: `${COMPONENT} Property[key.name=/^(templateUrl|styleUrls?)$/]`,
  message: 'Componentes usam template e styles inline: sem templateUrl, styleUrl ou styleUrls.',
};

// O no-restricted-syntax não se mescla entre blocos: o último bloco que casa com o arquivo vence.
// Por isso cada bloco abaixo repete o inlineOnly junto com a regra de nome de arquivo dele.
const restrict = (...rules) => ['error', ...rules];

export default defineConfig(
  { ignores: ['dist/', 'node_modules/', 'src/content/', '**/*.d.ts'] },
  {
    files: ['**/*.ts', '**/*.js', '**/*.mjs'],
    extends: [tseslint.configs.recommended],
    rules: { 'max-lines': ['error', MAX_LINES] },
  },
  {
    files: ['src/**/*.ts'],
    extends: [angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: { 'no-restricted-syntax': restrict(inlineOnly) },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['**/*.ng.ts', '**/*.page.ts', '**/*.spec.ts'],
    rules: {
      'no-restricted-syntax': restrict(inlineOnly, {
        selector: COMPONENT,
        message: 'Componente fica em arquivo .ng.ts (ou .page.ts, se for página).',
      }),
    },
  },
  {
    files: ['src/app/pages/**/*.ng.ts'],
    rules: {
      'no-restricted-syntax': restrict(inlineOnly, {
        selector: COMPONENT,
        message: 'Em src/app/pages, componente de página fica em arquivo .page.ts.',
      }),
    },
  },
  {
    files: ['src/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
  {
    files: ['**/*.css'],
    language: 'css/css',
    plugins: { css },
    extends: [css.configs.recommended],
    rules: {
      // Política do AGENTS.md: Baseline Newly available entra sem fallback; o que ainda falta em algum
      // navegador só entra como melhoria progressiva, que quem não suporta ignora sem quebrar.
      'css/use-baseline': [
        'error',
        {
          available: 'newly',
          allowProperties: ['interpolate-size'],
          allowPropertyValues: { 'text-wrap': ['pretty'] },
        },
      ],
      // As variáveis vêm do theme.css, que o ESLint não cruza com os outros arquivos.
      'css/no-invalid-properties': ['error', { allowUnknownVariables: true }],
    },
  },
);
