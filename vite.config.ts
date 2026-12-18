/// <reference types="vitest" />

import analog from '@analogjs/platform';
import angular from '@analogjs/vite-plugin-angular';
import nitro from '@analogjs/vite-plugin-nitro';
import browserslistToEsbuild from 'browserslist-to-esbuild';
import { defineConfig, PluginOption } from 'vite';
import devtoolsJson from 'vite-plugin-devtools-json';
import { generateServiceWorker } from './plugins/analog-sw.ts';
import { inlineGlobalStyles } from './plugins/inline-global-styles.ts';
import { anchorLinkExtension, headingIdIsolationExtension, tableExtension } from './plugins/marked-extensions.ts';
import { CODE_COLOR_REPLACEMENTS, CODE_THEMES } from './plugins/shiki-themes.ts';
import { addCopyButton } from './plugins/shiki-transformer.ts';
import { readingTimePlugin, unsplashImagePlugin } from './plugins/vite.build.start.ts';
import { getBlogPosts, getBlogTags } from './plugins/vite.prerender.utils.ts';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  publicDir: 'src/assets',
  build: {
    // Alvo vem do .browserslistrc, a mesma política de navegadores do resto do projeto.
    target: browserslistToEsbuild(),
  },
  resolve: {
    mainFields: ['module'],
    tsconfigPaths: true,
  },
  plugins: [
    analog({
      static: true,
      content: {
        highlighter: 'shiki',
        markedOptions: {
          extensions: [anchorLinkExtension, tableExtension, headingIdIsolationExtension],
        },
        shikiOptions: {
          highlight: {
            transformers: [addCopyButton()],
            themes: CODE_THEMES,
            colorReplacements: CODE_COLOR_REPLACEMENTS,
            defaultColor: false,
            cssVariablePrefix: '--shiki-',
          },
          highlighter: {
            themes: Object.values(CODE_THEMES),
            additionalLangs: ['shellscript', 'bat'],
          },
        },
      },
      prerender: {
        routes: async () => ['/', '/blog', '/about', ...getBlogPosts(), ...getBlogTags()],
        sitemap: {
          host: 'https://rodrigoalves.dev',
        },
      },
    }),
    angular({
      // angular.json's fileReplacements never worked with @analogjs/platform:vite
      // (see https://github.com/analogjs/analog/issues/1241) — it's silently
      // ignored there, so the swap has to happen here instead.
      fileReplacements: mode === 'production' ? [{ replace: 'src/env/env.ts', with: 'src/env/env.prod.ts' }] : [],
    }),
    nitro({
      prerender: {
        failOnError: true,
        // blog.html em vez de blog/index.html: o Netlify serve /blog direto, sem 301 para /blog/.
        autoSubfolderIndex: false,
      },
      hooks: {
        // Nesta ordem: o service worker guarda o hash de cada HTML, então o CSS já tem que estar inline.
        'prerender:done': async () => {
          await inlineGlobalStyles();
          await generateServiceWorker();
        },
      },
    }),
    unsplashImagePlugin(),
    readingTimePlugin(),
    devtoolsJson(),
  ] as PluginOption[],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['**/*.spec.ts'],
    reporters: ['default'],
  },
  define: {
    'import.meta.vitest': mode !== 'production',
  },
}));
