/** Base dos comandos que buscam dados em uma página pública e gravam um bloco no frontmatter de um post. */
import matter from 'gray-matter';
import { JSDOM } from 'jsdom';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';

const CONTENT_DIR = './src/content';
const REQUEST_TIMEOUT_MS = 15_000;
const FRONTMATTER_PATTERN = /^(---\n)([\s\S]*?\n)(?=---(?:\n|$))/;
/** Ordem dos blocos nos posts: um bloco novo entra antes do primeiro que vier depois dele nesta lista. */
const BLOCK_ORDER = ['featuredImage', 'music', 'timeToRead'];

type BlockKey = 'featuredImage' | 'music';

interface SaveBlockOptions {
  key: BlockKey;
  block: string;
  slug: string;
  contentDir: string;
}

interface FrontmatterCommand {
  name: string;
  key: BlockKey;
  fetchBlock: (link: string) => Promise<string>;
}

export async function fetchDocument(url: string): Promise<Document> {
  const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`${new URL(url).host} respondeu ${response.status} para ${url}`);
  }
  return new JSDOM(await response.text()).window.document;
}

export function readAttribute(document: Document, selector: string, attribute = 'content'): string {
  const value = document.querySelector(selector)?.getAttribute(attribute)?.trim();
  if (!value) {
    throw new Error(`A página não trouxe ${selector}: o link não existe mais ou o HTML do site mudou`);
  }
  return value;
}

/** A chave e as linhas indentadas abaixo dela, o que inclui valores dobrados em várias linhas (`>-`). */
function matchBlock(frontmatter: string, key: string): RegExpMatchArray | null {
  return frontmatter.match(new RegExp(`^${key}:.*\\n(?:[ \\t]+.*\\n)*`, 'm'));
}

export function formatBlock(key: BlockKey, value: Record<string, string>): string {
  // O gray-matter repassa as opções ao js-yaml, mas o tipo dele não declara lineWidth.
  const yamlOptions = { lineWidth: -1 } as Parameters<typeof matter.stringify>[2];
  return matchBlock(matter.stringify('', { [key]: value }, yamlOptions), key)![0];
}

function splitFrontmatter(post: string) {
  const match = post.match(FRONTMATTER_PATTERN);
  if (!match) {
    throw new Error('O post não tem um frontmatter válido');
  }
  const [header, opening, frontmatter] = match;
  return { opening, frontmatter, rest: post.slice(header.length) };
}

export function findBlock(post: string, key: BlockKey): string | undefined {
  return matchBlock(splitFrontmatter(post).frontmatter, key)?.[0];
}

function findInsertionIndex(frontmatter: string, key: BlockKey): number {
  const nextKeys = BLOCK_ORDER.slice(BLOCK_ORDER.indexOf(key) + 1);
  const indexes = nextKeys.flatMap(nextKey => matchBlock(frontmatter, nextKey)?.index ?? []);
  return Math.min(...indexes, frontmatter.length);
}

export function replaceBlock(post: string, key: BlockKey, block: string): string {
  const { opening, frontmatter, rest } = splitFrontmatter(post);
  const existing = matchBlock(frontmatter, key);
  const start = existing?.index ?? findInsertionIndex(frontmatter, key);
  const end = start + (existing?.[0].length ?? 0);
  return opening + frontmatter.slice(0, start) + block + frontmatter.slice(end) + rest;
}

export async function saveBlock({ key, block, slug, contentDir }: SaveBlockOptions): Promise<void> {
  const file = path.join(contentDir, `${slug}.md`);
  if (!existsSync(file)) {
    throw new Error(`Post não encontrado: ${file}`);
  }
  // O projeto usa LF: um post salvo em CRLF é convertido ao gravar.
  const post = (await fs.readFile(file, 'utf-8')).replaceAll('\r\n', '\n');
  const previousBlock = findBlock(post, key);
  await fs.writeFile(file, replaceBlock(post, key, block), 'utf-8');

  if (previousBlock) {
    console.log(`Antes:\n${previousBlock}\nDepois:`);
  }
  console.log(`${block}\nGravado em ${file}`);
}

async function executeCommand({ name, key, fetchBlock }: FrontmatterCommand): Promise<void> {
  const [link, slug] = process.argv.slice(2);
  if (!link) {
    throw new Error(`Uso: bun run ${name} <link> [slug]`);
  }
  const block = await fetchBlock(link);
  if (slug) {
    await saveBlock({ key, block, slug, contentDir: CONTENT_DIR });
  } else {
    console.log(block);
  }
}

export async function runFrontmatterCommand(command: FrontmatterCommand): Promise<void> {
  try {
    await executeCommand(command);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
