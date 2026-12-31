/**
 * Busca uma faixa do Spotify e grava o bloco `music` no frontmatter de um post. Sem slug, só imprime o bloco.
 * Uso: `bun run music <link> [slug]`.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchDocument, formatBlock, readAttribute, runFrontmatterCommand } from './post-frontmatter.ts';

const SPOTIFY_ORIGIN = 'https://open.spotify.com';
const TRACK_PATH_PATTERN = /^(?:\/intl-[a-z-]+)?\/track\/([A-Za-z0-9]{22})\/?$/i;
const ARTIST_SEPARATOR = ', ';

interface Track {
  name: string;
  artists: string[];
}

export function normalizeTrackUrl(link: string): string {
  const url = URL.canParse(link) ? new URL(link) : undefined;
  const trackId = url?.origin === SPOTIFY_ORIGIN ? url.pathname.match(TRACK_PATH_PATTERN)?.[1] : undefined;
  if (!trackId) {
    throw new Error(`Link inválido: "${link}". Use o link de uma faixa, como ${SPOTIFY_ORIGIN}/track/<id>`);
  }
  return `${SPOTIFY_ORIGIN}/track/${trackId}`;
}

function parseTrack(document: Document): Track {
  return {
    name: readAttribute(document, 'meta[property="og:title"]'),
    artists: readAttribute(document, 'meta[name="music:musician_description"]').split(ARTIST_SEPARATOR),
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

export async function fetchMusicBlock(link: string): Promise<string> {
  const url = normalizeTrackUrl(link);
  return formatBlock('music', { title: formatTitle(parseTrack(await fetchDocument(url))), url });
}

const isRunningDirectly = fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isRunningDirectly) {
  runFrontmatterCommand({ name: 'music', key: 'music', fetchBlock: fetchMusicBlock });
}
