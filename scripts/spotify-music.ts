/**
 * Busca uma faixa do Spotify e grava o bloco `music` no frontmatter de um post. Sem slug, só imprime o bloco.
 * Uso: `bun run music <link> [slug]`.
 */
import matter from 'gray-matter';
import { JSDOM } from 'jsdom';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CONTENT_DIR = './src/content';
const SPOTIFY_ORIGIN = 'https://open.spotify.com';
const TRACK_PATH_PATTERN = /^(?:\/intl-[a-z-]+)?\/track\/([A-Za-z0-9]{22})\/?$/i;
const REQUEST_TIMEOUT_MS = 15_000;
const ARTIST_SEPARATOR = ', ';

const FRONTMATTER_PATTERN = /^(---\n)([\s\S]*?\n)(?=---(?:\n|$))/;
/** A chave e as linhas indentadas abaixo dela, o que inclui a URL dobrada em várias linhas (`>-`). */
const MUSIC_BLOCK_PATTERN = /^music:.*\n(?:[ \t]+.*\n)*/m;
const TIME_TO_READ_PATTERN = /^timeToRead:/m;

interface Track {
  name: string;
  artists: string[];
}

interface SaveMusicOptions {
  block: string;
  slug: string;
  contentDir: string;
}

export function normalizeTrackUrl(link: string): string {
  const url = URL.canParse(link) ? new URL(link) : undefined;
  const trackId = url?.origin === SPOTIFY_ORIGIN ? url.pathname.match(TRACK_PATH_PATTERN)?.[1] : undefined;
  if (!trackId) {
    throw new Error(`Link inválido: "${link}". Use o link de uma faixa, como ${SPOTIFY_ORIGIN}/track/<id>`);
  }
  return `${SPOTIFY_ORIGIN}/track/${trackId}`;
}

function readMetaContent(document: Document, selector: string): string {
  const content = document.querySelector(selector)?.getAttribute('content')?.trim();
  if (!content) {
    throw new Error(`A página do Spotify não trouxe ${selector}: a faixa não existe ou o HTML mudou`);
  }
  return content;
}

export function parseTrack(html: string): Track {
  const { document } = new JSDOM(html).window;
  return {
    name: readMetaContent(document, 'meta[property="og:title"]'),
    artists: readMetaContent(document, 'meta[name="music:musician_description"]').split(ARTIST_SEPARATOR),
  };
}

/** Compara palavras inteiras, para a artista "Sia" não contar como citada em "Fantasia". */
function isMentioned(artist: string, trackName: string): boolean {
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${RegExp.escape(artist)}(?![\\p{L}\\p{N}])`, 'iu');
  return pattern.test(trackName);
}

export function formatTitle({ name, artists: [mainArtist, ...guests] }: Track): string {
  const credited = [mainArtist, ...guests.filter(guest => !isMentioned(guest, name))];
  return `${name} - ${credited.join(ARTIST_SEPARATOR)}`;
}

export function formatMusicBlock(music: { title: string; url: string }): string {
  // O gray-matter repassa as opções ao js-yaml, mas o tipo dele não declara lineWidth.
  const yamlOptions = { lineWidth: -1 } as Parameters<typeof matter.stringify>[2];
  return matter.stringify('', { music }, yamlOptions).match(MUSIC_BLOCK_PATTERN)![0];
}

function splitFrontmatter(post: string) {
  const match = post.match(FRONTMATTER_PATTERN);
  if (!match) {
    throw new Error('O post não tem um frontmatter válido');
  }
  const [header, opening, frontmatter] = match;
  return { opening, frontmatter, rest: post.slice(header.length) };
}

export function findMusicBlock(post: string): string | undefined {
  return splitFrontmatter(post).frontmatter.match(MUSIC_BLOCK_PATTERN)?.[0];
}

export function replaceMusicBlock(post: string, block: string): string {
  const { opening, frontmatter, rest } = splitFrontmatter(post);
  const existing = frontmatter.match(MUSIC_BLOCK_PATTERN);
  const start = existing?.index ?? frontmatter.match(TIME_TO_READ_PATTERN)?.index ?? frontmatter.length;
  const end = start + (existing?.[0].length ?? 0);
  return opening + frontmatter.slice(0, start) + block + frontmatter.slice(end) + rest;
}

export async function fetchMusicBlock(link: string): Promise<string> {
  const url = normalizeTrackUrl(link);
  const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`O Spotify respondeu ${response.status} para ${url}`);
  }
  return formatMusicBlock({ title: formatTitle(parseTrack(await response.text())), url });
}

export async function saveMusic({ block, slug, contentDir }: SaveMusicOptions): Promise<void> {
  const file = path.join(contentDir, `${slug}.md`);
  if (!existsSync(file)) {
    throw new Error(`Post não encontrado: ${file}`);
  }
  // O projeto usa LF: um post salvo em CRLF é convertido ao gravar.
  const post = (await fs.readFile(file, 'utf-8')).replaceAll('\r\n', '\n');
  const previousBlock = findMusicBlock(post);
  await fs.writeFile(file, replaceMusicBlock(post, block), 'utf-8');

  if (previousBlock) {
    console.log(`Antes:\n${previousBlock}\nDepois:`);
  }
  console.log(`${block}\nGravado em ${file}`);
}

async function main([link, slug]: string[]): Promise<void> {
  if (!link) {
    throw new Error('Uso: bun run music <link> [slug]');
  }
  const block = await fetchMusicBlock(link);
  if (slug) {
    await saveMusic({ block, slug, contentDir: CONTENT_DIR });
  } else {
    console.log(block);
  }
}

const isRunningDirectly = fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isRunningDirectly) {
  main(process.argv.slice(2)).catch((error: Error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
