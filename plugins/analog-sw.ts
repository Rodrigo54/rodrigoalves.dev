import { augmentAppWithServiceWorker } from '@angular/build/private';
import * as path from 'node:path';
import { Plugin } from 'vite';

const CLIENT_ENVIRONMENT = 'client';

export function swBuildPlugin(): Plugin {
  return {
    name: 'analog-sw',
    apply: 'build',
    // Os builds de client e SSR rodam em paralelo como environments do Vite; o service worker
    // só pode ser gerado depois que o client terminou de escrever o outDir dele.
    applyToEnvironment(environment) {
      return environment.name === CLIENT_ENVIRONMENT;
    },
    async closeBundle() {
      console.log('Building service worker');
      const root = process.cwd();
      const outputPath = path.resolve(root, this.environment.config.build.outDir);
      await augmentAppWithServiceWorker('.', root, outputPath, '/');
    },
  };
}
