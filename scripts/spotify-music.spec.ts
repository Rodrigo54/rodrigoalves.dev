// @vitest-environment node
import matter from 'gray-matter';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  fetchMusicBlock,
  findMusicBlock,
  formatMusicBlock,
  formatTitle,
  normalizeTrackUrl,
  parseTrack,
  replaceMusicBlock,
  saveMusic,
} from './spotify-music.ts';

const TRACK_ID = '6OC87jHRiovNPEUrgaqFSu';
const TRACK_URL = `https://open.spotify.com/track/${TRACK_ID}`;
const BLOCK = formatMusicBlock({ title: 'Shadow Of A Man - Lady Gaga', url: TRACK_URL });
const TRACK_HTML =
  '<meta property="og:title" content="Shadow Of A Man"/><meta name="music:musician_description" content="Lady Gaga"/>';

const buildPost = (music: string) =>
  `---\ntitle: Post\ntags:\n  - php\n${music}timeToRead:\n  minutes: 1\n---\n\nmusic: no corpo\n\n---\n`;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('normalizeTrackUrl', () => {
  it.each([TRACK_URL, `${TRACK_URL}?si=b860002366a54484`, `https://open.spotify.com/intl-pt/track/${TRACK_ID}?si=b86`])(
    'limpa %s',
    link => expect(normalizeTrackUrl(link)).toBe(TRACK_URL),
  );

  it.each([
    `https://open.spotify.com/album/${TRACK_ID}`,
    `https://open.spotify.com/playlist/${TRACK_ID}`,
    `https://open.spotify.com/episode/${TRACK_ID}`,
    'https://spotify.link/abc123',
    `https://exemplo.com/track/${TRACK_ID}`,
    'https://open.spotify.com/track/curto',
    'texto qualquer',
  ])('recusa %s', link => expect(() => normalizeTrackUrl(link)).toThrow('Link inválido'));
});

describe('parseTrack', () => {
  it('lê o nome e os artistas, decodificando entidades', () => {
    const html =
      '<meta property="og:title" content="Rock &amp; Roll&#x27;s"/>' +
      '<meta name="music:musician_description" content="Wallows, Clairo"/>';
    expect(parseTrack(html)).toEqual({ name: "Rock & Roll's", artists: ['Wallows', 'Clairo'] });
  });

  it.each([
    ['og:title', '<meta name="music:musician_description" content="Lady Gaga"/>'],
    ['music:musician_description', '<meta property="og:title" content="Shadow Of A Man"/>'],
  ])('falha sem %s', (tag, html) => expect(() => parseTrack(html)).toThrow(tag));
});

describe('formatTitle', () => {
  it.each([
    ['Are You Bored Yet? (feat. Clairo)', ['Wallows', 'Clairo'], 'Are You Bored Yet? (feat. Clairo) - Wallows'],
    ['Bon Appétit', ['Katy Perry', 'Migos'], 'Bon Appétit - Katy Perry, Migos'],
    ['Iron Maiden', ['Iron Maiden'], 'Iron Maiden - Iron Maiden'],
    ['Fantasia', ['David Guetta', 'Sia'], 'Fantasia - David Guetta, Sia'],
    ['Song (feat. A$AP Rocky)', ['Lana', 'A$AP Rocky'], 'Song (feat. A$AP Rocky) - Lana'],
  ])('%s de %j', (name, artists, title) => expect(formatTitle({ name, artists })).toBe(title));
});

describe('replaceMusicBlock', () => {
  const foldedBlock = `music:\n  title: Antiga\n  url: >-\n    ${TRACK_URL}?si=1\n`;

  it('troca só o bloco music, mesmo com a URL dobrada', () => {
    const post = buildPost(foldedBlock);
    expect(findMusicBlock(post)).toBe(foldedBlock);
    expect(replaceMusicBlock(post, BLOCK)).toBe(buildPost(BLOCK));
  });

  it('insere antes de timeToRead quando não há music', () => {
    expect(replaceMusicBlock(buildPost(''), BLOCK)).toBe(buildPost(BLOCK));
  });

  it('insere no fim do frontmatter quando não há timeToRead', () => {
    expect(replaceMusicBlock('---\ntitle: Post\n---\nCorpo', BLOCK)).toBe(`---\ntitle: Post\n${BLOCK}---\nCorpo`);
  });

  it.each(['Tudo: "aspas" & \'simples\' # $& - X', '99 - Toto', '- @a - B', `${'Longa '.repeat(30)}- X`])(
    'gera YAML válido para %s',
    title => {
      const post = replaceMusicBlock(buildPost(''), formatMusicBlock({ title, url: TRACK_URL }));
      expect(matter(post).data['music']).toEqual({ title, url: TRACK_URL });
    },
  );

  it('recusa post sem frontmatter', () => {
    expect(() => replaceMusicBlock('Só texto', BLOCK)).toThrow('frontmatter');
  });
});

describe('fetchMusicBlock', () => {
  it('monta o bloco a partir da página da faixa', async () => {
    const fetchMock = vi.fn(async () => new Response(TRACK_HTML));
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchMusicBlock(`${TRACK_URL}?si=1`)).toBe(BLOCK);
    expect(fetchMock).toHaveBeenCalledWith(TRACK_URL, expect.anything());
  });

  it('falha quando o Spotify responde com erro', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }));
    await expect(fetchMusicBlock(TRACK_URL)).rejects.toThrow('404');
  });
});

describe('saveMusic', () => {
  let contentDir: string;

  beforeEach(() => {
    contentDir = mkdtempSync(path.join(tmpdir(), 'spotify-music-'));
  });

  afterEach(() => rmSync(contentDir, { recursive: true, force: true }));

  it('grava no post e mostra o antes e o depois', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const file = path.join(contentDir, 'post.md');
    writeFileSync(file, buildPost('music:\n  title: Antiga\n'));

    await saveMusic({ block: BLOCK, slug: 'post', contentDir });

    expect(readFileSync(file, 'utf-8')).toBe(buildPost(BLOCK));
    const output = log.mock.calls.flat().join('\n');
    expect(output).toContain('Antiga');
    expect(output).toContain(BLOCK);
  });

  it('converte para LF um post salvo em CRLF', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const file = path.join(contentDir, 'post.md');
    writeFileSync(file, buildPost('music:\n  title: Antiga\n').replaceAll('\n', '\r\n'));

    await saveMusic({ block: BLOCK, slug: 'post', contentDir });

    expect(readFileSync(file, 'utf-8')).toBe(buildPost(BLOCK));
  });

  it('falha sem criar arquivo quando o post não existe', async () => {
    await expect(saveMusic({ block: BLOCK, slug: 'ausente', contentDir })).rejects.toThrow('Post não encontrado');
    expect(readdirSync(contentDir)).toEqual([]);
  });
});
