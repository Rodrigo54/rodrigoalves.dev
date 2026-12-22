// @vitest-environment node
import matter from 'gray-matter';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchMusicBlock, formatTitle, normalizeTrackUrl } from './spotify-music.ts';

const TRACK_ID = '6OC87jHRiovNPEUrgaqFSu';
const TRACK_URL = `https://open.spotify.com/track/${TRACK_ID}`;
const NAME_TAG = '<meta property="og:title" content="Rock &amp; Roll&#x27;s"/>';
const ARTISTS_TAG = '<meta name="music:musician_description" content="Wallows, Clairo"/>';

afterEach(() => vi.unstubAllGlobals());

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

describe('formatTitle', () => {
  it.each([
    ['Are You Bored Yet? (feat. Clairo)', ['Wallows', 'Clairo'], 'Are You Bored Yet? (feat. Clairo) - Wallows'],
    ['Bon Appétit', ['Katy Perry', 'Migos'], 'Bon Appétit - Katy Perry, Migos'],
    ['Iron Maiden', ['Iron Maiden'], 'Iron Maiden - Iron Maiden'],
    ['Fantasia', ['David Guetta', 'Sia'], 'Fantasia - David Guetta, Sia'],
    ['Song (feat. A$AP Rocky)', ['Lana', 'A$AP Rocky'], 'Song (feat. A$AP Rocky) - Lana'],
  ])('%s de %j', (name, artists, title) => expect(formatTitle({ name, artists })).toBe(title));
});

describe('fetchMusicBlock', () => {
  it('monta o bloco a partir da página da faixa, decodificando entidades', async () => {
    const fetchMock = vi.fn(async () => new Response(NAME_TAG + ARTISTS_TAG));
    vi.stubGlobal('fetch', fetchMock);

    const block = await fetchMusicBlock(`${TRACK_URL}?si=1`);

    expect(fetchMock).toHaveBeenCalledWith(TRACK_URL, expect.anything());
    expect(matter(`---\n${block}---\n`).data).toEqual({
      music: { title: "Rock & Roll's - Wallows, Clairo", url: TRACK_URL },
    });
  });

  it.each([
    ['og:title', ARTISTS_TAG],
    ['music:musician_description', NAME_TAG],
  ])('falha sem %s', async (tag, html) => {
    vi.stubGlobal('fetch', async () => new Response(html));
    await expect(fetchMusicBlock(TRACK_URL)).rejects.toThrow(tag);
  });
});
