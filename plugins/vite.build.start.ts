import { Plugin, UserConfig } from 'vite';
import { processImages } from '../scripts/process-unsplash-imgs.ts';
import { processReadTimes } from '../scripts/reading-time.ts';

// Imagens e tempos de leitura já saem do postinstall (bun install); no deploy e no CI o build não refaz.
const shouldSkipContentProcessing = process.env['SKIP_CONTENT_PROCESSING'] === 'true';

export function unsplashImagePlugin(): Plugin {
  let config: UserConfig;
  return {
    name: 'vite-plugin-unsplash-image-processor',
    apply: 'build', // roda só em build
    config(_config) {
      config = _config;
    },
    async buildStart() {
      if (config.build?.ssr || shouldSkipContentProcessing) {
        return;
      }
      await processImages();
    },
  };
}

export function readingTimePlugin(): Plugin {
  let config: UserConfig;
  return {
    name: 'vite-plugin-reading-time',
    apply: 'build', // roda só em build
    config(_config) {
      config = _config;
    },
    async buildStart() {
      if (config.build?.ssr || shouldSkipContentProcessing) {
        return;
      }
      await processReadTimes();
    },
  };
}
