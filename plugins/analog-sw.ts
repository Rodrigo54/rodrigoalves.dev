import { augmentAppWithServiceWorker } from '@angular/build/private';
import * as path from 'node:path';

/** Pasta publicada (netlify.toml): o Analog copia o client para cá e o prerender grava as páginas por cima. */
const PUBLIC_DIR = 'dist/analog/public';

/**
 * Gera o service worker (ngsw-worker.js e ngsw.json) sobre a pasta publicada. Precisa rodar depois do
 * prerender: ele reescreve o index.html, e um ngsw.json com o hash antigo deixa o worker degradado
 * (falha na inicialização e segura cada navegação por segundos).
 */
export async function generateServiceWorker() {
  console.log('Building service worker');
  const root = process.cwd();
  await augmentAppWithServiceWorker('.', root, path.resolve(root, PUBLIC_DIR), '/');
}
