import { augmentAppWithServiceWorker } from '@angular/build/private';
import { copyFile } from 'node:fs/promises';
import * as path from 'node:path';

/** Saída do build do client: o index.html daqui é o template sem conteúdo prerenderizado. */
const CLIENT_DIR = 'dist/client';
/** Pasta publicada (netlify.toml): o Analog copia o client para cá e o prerender grava as páginas por cima. */
export const PUBLIC_DIR = 'dist/analog/public';
/** Shell servido pelo worker nas navegações offline; precisa bater com o "index" do ngsw-config.json. */
const SHELL_FILE = 'index.csr.html';

/**
 * Gera o service worker (ngsw-worker.js e ngsw.json) sobre a pasta publicada. Precisa rodar depois do
 * prerender: ele reescreve o index.html, e um ngsw.json com o hash antigo deixa o worker degradado
 * (falha na inicialização e segura cada navegação por segundos).
 *
 * O shell offline é o template do client, e não o index.html publicado: aquele é a home prerenderizada,
 * e servi-lo em outra rota faz a hidratação encontrar o conteúdo da home.
 */
export async function generateServiceWorker() {
  console.log('Building service worker');
  const root = process.cwd();
  const publicDir = path.resolve(root, PUBLIC_DIR);
  await copyFile(path.resolve(root, CLIENT_DIR, 'index.html'), path.join(publicDir, SHELL_FILE));
  await augmentAppWithServiceWorker('.', root, publicDir, '/');
}
