/**
 * Confere o ngsw.json publicado. Um hash divergente deixa o service worker degradado (falha na
 * inicialização e segura cada navegação por segundos) sem nenhum erro visível, e um chunk fora do
 * prefetch quebra a leitura offline em silêncio; por isso o build falha aqui.
 * Rodar depois do build: `bun scripts/check-ngsw.ts`.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const PUBLIC_DIR = 'dist/analog/public';
const PREFETCH_GROUP = 'app';
/** Atributo que o Angular grava no app-root de uma página renderizada no servidor. */
const SERVER_RENDERED_MARKER = 'ng-server-context';

interface NgswManifest {
  index: string;
  assetGroups: { name: string; urls: string[] }[];
  hashTable: Record<string, string>;
}

const sha1 = (file: string) => createHash('sha1').update(readFileSync(file)).digest('hex');
const listUrls = (dir: string, extension: string) =>
  readdirSync(join(PUBLIC_DIR, dir))
    .filter(name => name.endsWith(extension))
    .map(name => `/${dir}/${name}`);

const manifest: NgswManifest = JSON.parse(readFileSync(join(PUBLIC_DIR, 'ngsw.json'), 'utf-8'));
const errors: string[] = [];

const mismatches = Object.entries(manifest.hashTable).filter(([url, hash]) => sha1(join(PUBLIC_DIR, url)) !== hash);
mismatches.forEach(([url]) => errors.push(`hash divergente: ${url}`));

// O shell offline não pode ser uma página prerenderizada (ver plugins/analog-sw.ts).
if (readFileSync(join(PUBLIC_DIR, manifest.index), 'utf-8').includes(SERVER_RENDERED_MARKER)) {
  errors.push(`o index ${manifest.index} é uma página prerenderizada, não o shell CSR`);
}

const prefetched = new Set(manifest.assetGroups.find(group => group.name === PREFETCH_GROUP)?.urls);
const required = [
  manifest.index,
  ...listUrls('assets', '.js'),
  ...listUrls('assets', '.css'),
  ...listUrls('fonts', '.woff2'),
];
required.filter(url => !prefetched.has(url)).forEach(url => errors.push(`fora do prefetch: ${url}`));

if (errors.length > 0) {
  console.error(`ngsw.json inválido em ${PUBLIC_DIR}:`);
  errors.forEach(error => console.error(`  ${error}`));
  process.exit(1);
}
console.log(`ngsw.json confere: ${Object.keys(manifest.hashTable).length} arquivos, ${prefetched.size} em prefetch.`);
