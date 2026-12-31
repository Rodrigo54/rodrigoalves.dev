// @vitest-environment node
import matter from 'gray-matter';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fetchDocument, findBlock, formatBlock, replaceBlock, saveBlock } from './post-frontmatter.ts';

const URL_VALUE = 'https://exemplo.com/1';
const MUSIC = formatBlock('music', { title: 'Shadow Of A Man - Lady Gaga', url: URL_VALUE });
const IMAGE = formatBlock('featuredImage', { name: 'Ondas', raw: URL_VALUE });
const FOLDED_MUSIC = `music:\n  title: Antiga\n  url: >-\n    ${URL_VALUE}?si=1\n`;

const buildPost = (blocks: string) =>
  `---\ntitle: Post\ntags:\n  - php\n${blocks}timeToRead:\n  minutes: 1\n---\n\nmusic: no corpo\n\n---\n`;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('replaceBlock', () => {
  it('troca só o bloco pedido, mesmo com valor dobrado em várias linhas', () => {
    const post = buildPost(IMAGE + FOLDED_MUSIC);
    expect(findBlock(post, 'music')).toBe(FOLDED_MUSIC);
    expect(replaceBlock(post, 'music', MUSIC)).toBe(buildPost(IMAGE + MUSIC));
  });

  it('insere cada bloco na ordem usada nos posts', () => {
    expect(replaceBlock(buildPost(''), 'music', MUSIC)).toBe(buildPost(MUSIC));
    expect(replaceBlock(buildPost(MUSIC), 'featuredImage', IMAGE)).toBe(buildPost(IMAGE + MUSIC));
    expect(replaceBlock(buildPost(IMAGE), 'music', MUSIC)).toBe(buildPost(IMAGE + MUSIC));
  });

  it('insere no fim do frontmatter quando não há bloco seguinte', () => {
    expect(replaceBlock('---\ntitle: Post\n---\nCorpo', 'music', MUSIC)).toBe(`---\ntitle: Post\n${MUSIC}---\nCorpo`);
  });

  it.each(['Tudo: "aspas" & \'simples\' # $& - X', '99 - Toto', '- @a - B', `${'Longa '.repeat(30)}- X`])(
    'gera YAML válido para %s',
    title => {
      const post = replaceBlock(buildPost(''), 'music', formatBlock('music', { title, url: URL_VALUE }));
      expect(matter(post).data['music']).toEqual({ title, url: URL_VALUE });
    },
  );

  it('recusa post sem frontmatter', () => {
    expect(() => replaceBlock('Só texto', 'music', MUSIC)).toThrow('frontmatter');
  });
});

describe('fetchDocument', () => {
  it('falha quando o site responde com erro', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }));
    await expect(fetchDocument(URL_VALUE)).rejects.toThrow('exemplo.com respondeu 404');
  });
});

describe('saveBlock', () => {
  let contentDir: string;

  beforeEach(() => {
    contentDir = mkdtempSync(path.join(tmpdir(), 'post-frontmatter-'));
  });

  afterEach(() => rmSync(contentDir, { recursive: true, force: true }));

  it('grava em LF um post salvo em CRLF e mostra o antes e o depois', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const file = path.join(contentDir, 'post.md');
    writeFileSync(file, buildPost(FOLDED_MUSIC).replaceAll('\n', '\r\n'));

    await saveBlock({ key: 'music', block: MUSIC, slug: 'post', contentDir });

    expect(readFileSync(file, 'utf-8')).toBe(buildPost(MUSIC));
    const output = log.mock.calls.flat().join('\n');
    expect(output).toContain(FOLDED_MUSIC);
    expect(output).toContain(MUSIC);
  });

  it('falha sem criar arquivo quando o post não existe', async () => {
    const saving = saveBlock({ key: 'music', block: MUSIC, slug: 'ausente', contentDir });
    await expect(saving).rejects.toThrow('Post não encontrado');
    expect(readdirSync(contentDir)).toEqual([]);
  });
});
