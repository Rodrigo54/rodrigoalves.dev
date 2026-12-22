// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const SOURCE_DIR = 'src/';
/** Declaração de espaço ou de tamanho de fonte; as definições dos tokens (--space-*) não casam. */
const DECLARATION_PATTERN = /(?<![\w-])((?:padding|margin|gap|row-gap|column-gap)[\w-]*|font-size)\s*:\s*([^;{}]+);/g;
const LITERAL_LENGTH_PATTERN = /(?<![\w.-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em|ch|pt|vw|vh|%)/;

function findLiteralValues(source: string): string[] {
  return [...source.matchAll(DECLARATION_PATTERN)]
    .filter(([, , value]) => LITERAL_LENGTH_PATTERN.test(value))
    .map(([, property, value]) => `${property}: ${value}`);
}

function listStyledFiles(): string[] {
  return readdirSync(SOURCE_DIR, { recursive: true, encoding: 'utf-8' })
    .filter(file => /\.(css|ts)$/.test(file) && !file.endsWith('.spec.ts'))
    .map(file => SOURCE_DIR + file);
}

describe('escalas de espaçamento e de tipografia', () => {
  it('reconhece valores soltos e ignora tokens, zero e definições', () => {
    expect(findLiteralValues('a { padding: 25px; margin: 0 auto 1.6rem; gap: 9px; font-size: 1.1rem; }')).toEqual([
      'padding: 25px',
      'margin: 0 auto 1.6rem',
      'gap: 9px',
      'font-size: 1.1rem',
    ]);
    expect(
      findLiteralValues(
        '--space-item: 0.5rem; a { margin: 0 auto; gap: var(--space-item); padding: calc(-1 * var(--x)); width: 9px; }',
      ),
    ).toEqual([]);
  });

  it('os estilos do site só usam os tokens de src/style/theme.css', () => {
    const files = listStyledFiles();
    expect(files.length).toBeGreaterThan(0);

    const violations = files.flatMap(file =>
      findLiteralValues(readFileSync(file, 'utf-8')).map(declaration => `${file}: ${declaration}`),
    );
    expect(violations).toEqual([]);
  });
});
