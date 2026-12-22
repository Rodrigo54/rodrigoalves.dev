/**
 * Busca uma foto do Unsplash e grava o bloco `featuredImage` no frontmatter de um post. Sem slug, só imprime o bloco.
 * Uso: `bun run featured-image <link> [slug]`.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchDocument, formatBlock, readAttribute, runFrontmatterCommand } from './post-frontmatter.ts';

const UNSPLASH_ORIGIN = 'https://unsplash.com';
/** As fotos do Unsplash+ vêm de plus.unsplash.com: são pagas e a prévia tem marca-d'água. */
const FREE_IMAGE_ORIGIN = 'https://images.unsplash.com';
/** O id são os 11 últimos caracteres do caminho; o texto antes dele muda com o idioma. */
const PHOTO_PATH_PATTERN = /^(?:\/[a-z]{2}(?:-[a-z]{2})?)?\/(?:photos|fotografias)\/(?:[^/]+-)?([\w-]{11})\/?$/i;
const TITLE_SUFFIX_PATTERN = / – Fotografia grátis na Unsplash$/;

export function normalizePhotoUrl(link: string): string {
  const url = URL.canParse(link) ? new URL(link) : undefined;
  const photoId = url?.origin === UNSPLASH_ORIGIN ? url.pathname.match(PHOTO_PATH_PATTERN)?.[1] : undefined;
  if (!photoId) {
    throw new Error(`Link inválido: "${link}". Use o link de uma foto, como ${UNSPLASH_ORIGIN}/photos/<id>`);
  }
  return `${UNSPLASH_ORIGIN}/pt-br/fotografias/${photoId}`;
}

function parseRawImageUrl(document: Document): string {
  const { origin, pathname } = new URL(readAttribute(document, 'meta[property="og:image"]'));
  if (origin !== FREE_IMAGE_ORIGIN) {
    throw new Error('A foto é do Unsplash+ (paga). Escolha uma foto gratuita');
  }
  return origin + pathname;
}

function parsePhotoName(document: Document): string {
  if (!TITLE_SUFFIX_PATTERN.test(document.title)) {
    throw new Error(`Título inesperado na página do Unsplash: "${document.title}"`);
  }
  return document.title.replace(TITLE_SUFFIX_PATTERN, '');
}

export async function fetchFeaturedImageBlock(link: string): Promise<string> {
  const document = await fetchDocument(normalizePhotoUrl(link));
  const raw = parseRawImageUrl(document);
  return formatBlock('featuredImage', {
    name: parsePhotoName(document),
    author: readAttribute(document, 'meta[name="twitter:creator"]'),
    url: readAttribute(document, 'link[rel="canonical"]', 'href'),
    raw,
  });
}

const isRunningDirectly = fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isRunningDirectly) {
  runFrontmatterCommand({ name: 'featured-image', key: 'featuredImage', fetchBlock: fetchFeaturedImageBlock });
}
