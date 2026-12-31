// @vitest-environment node
import matter from 'gray-matter';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchFeaturedImageBlock, normalizePhotoUrl } from './unsplash-featured-image.ts';

const PHOTO_ID = '3P3NHLZGCp8';
const PHOTO_URL = `https://unsplash.com/pt-br/fotografias/${PHOTO_ID}`;
const CANONICAL_URL = `https://unsplash.com/pt-br/fotografias/birds-eyeview-do-litoral-${PHOTO_ID}`;
const RAW_URL = 'https://images.unsplash.com/photo-1503197979108-c824168d51a8';

const PHOTO = {
  title: 'Ondas do oceano – Fotografia grátis na Unsplash',
  author: '@lance_asper',
  image: `${RAW_URL}?mark=logo.png&amp;w=1200`,
};

const stubPhotoPage = ({ title, author, image }: typeof PHOTO) => {
  const html =
    `<title>${title}</title><link rel="canonical" href="${CANONICAL_URL}"/>` +
    `<meta name="twitter:creator" content="${author}"/><meta property="og:image" content="${image}"/>`;
  const fetchMock = vi.fn(async () => new Response(html));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

afterEach(() => vi.unstubAllGlobals());

describe('normalizePhotoUrl', () => {
  it.each([
    CANONICAL_URL,
    `https://unsplash.com/photos/${PHOTO_ID}`,
    `https://unsplash.com/photos/birds-eyeview-of-seashore-${PHOTO_ID}?utm_source=x`,
  ])('usa a página em português de %s', link => expect(normalizePhotoUrl(link)).toBe(PHOTO_URL));

  it.each(['-_abcDEF123', 'ab-cd_ef-gh'])('aceita o id %s, com hífen e sublinhado', id => {
    expect(normalizePhotoUrl(`https://unsplash.com/photos/a-photo-${id}`)).toMatch(new RegExp(`/${id}$`));
  });

  it.each([
    RAW_URL,
    'https://unsplash.com/@lance_asper',
    'https://unsplash.com/s/photos/mountain-view',
    `https://unsplash.com/collections/${PHOTO_ID}`,
    `https://exemplo.com/photos/${PHOTO_ID}`,
    'texto qualquer',
  ])('recusa %s', link => expect(() => normalizePhotoUrl(link)).toThrow('Link inválido'));
});

describe('fetchFeaturedImageBlock', () => {
  it('monta o bloco a partir da página da foto', async () => {
    const fetchMock = stubPhotoPage(PHOTO);

    const block = await fetchFeaturedImageBlock(CANONICAL_URL);

    expect(fetchMock).toHaveBeenCalledWith(PHOTO_URL, expect.anything());
    expect(matter(`---\n${block}---\n`).data).toEqual({
      featuredImage: { name: 'Ondas do oceano', author: '@lance_asper', url: CANONICAL_URL, raw: RAW_URL },
    });
  });

  it('recusa foto do Unsplash+', async () => {
    stubPhotoPage({ ...PHOTO, image: 'https://plus.unsplash.com/premium_photo-1' });
    await expect(fetchFeaturedImageBlock(PHOTO_URL)).rejects.toThrow('Unsplash+');
  });

  it('falha quando o título foge do formato esperado', async () => {
    stubPhotoPage({ ...PHOTO, title: 'Outra coisa' });
    await expect(fetchFeaturedImageBlock(PHOTO_URL)).rejects.toThrow('Título inesperado');
  });

  it('falha sem o autor', async () => {
    stubPhotoPage({ ...PHOTO, author: '' });
    await expect(fetchFeaturedImageBlock(PHOTO_URL)).rejects.toThrow('twitter:creator');
  });
});
