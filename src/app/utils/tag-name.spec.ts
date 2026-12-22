import { formatTagName, TAG_NAMES } from '@utils/tag-name';
import matter from 'gray-matter';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const CONTENT_DIR = 'src/content/';

function readContentTags(): string[] {
  const posts = readdirSync(CONTENT_DIR).filter(file => file.endsWith('.md'));
  return [
    ...new Set(posts.flatMap(file => matter(readFileSync(CONTENT_DIR + file, 'utf-8')).data['tags'] as string[])),
  ];
}

describe('formatTagName', () => {
  it('usa a escrita oficial', () => {
    expect(formatTagName('typescript')).toBe('TypeScript');
    expect(formatTagName('nodejs')).toBe('Node.js');
    expect(formatTagName('php')).toBe('PHP');
  });

  it('põe só a inicial maiúscula numa tag fora da lista', () => {
    expect(formatTagName('docker')).toBe('Docker');
    expect(formatTagName('')).toBe('');
  });

  it.each(readContentTags())('a tag "%s" dos posts tem a escrita definida', tag => {
    expect(Object.keys(TAG_NAMES)).toContain(tag);
  });
});
