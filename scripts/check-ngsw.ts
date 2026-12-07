/**
 * Confere se o ngsw.json publicado bate com os arquivos que ele lista. Um hash divergente deixa o
 * service worker degradado (falha na inicialização e segura cada navegação por segundos), sem nenhum
 * erro visível; por isso o build falha aqui. Rodar depois do build: `bun scripts/check-ngsw.ts`.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const PUBLIC_DIR = 'dist/analog/public';

interface NgswManifest {
  hashTable: Record<string, string>;
}

const sha1 = (file: string) => createHash('sha1').update(readFileSync(file)).digest('hex');

const { hashTable }: NgswManifest = JSON.parse(readFileSync(join(PUBLIC_DIR, 'ngsw.json'), 'utf-8'));
const mismatches = Object.entries(hashTable).filter(([url, hash]) => sha1(join(PUBLIC_DIR, url)) !== hash);

if (mismatches.length > 0) {
  console.error(`ngsw.json diverge de ${mismatches.length} arquivo(s) em ${PUBLIC_DIR}:`);
  mismatches.forEach(([url]) => console.error(`  ${url}`));
  process.exit(1);
}
console.log(`ngsw.json confere com os ${Object.keys(hashTable).length} arquivos publicados.`);
