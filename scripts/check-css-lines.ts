/**
 * Aplica aos .css o mesmo limite de linhas que o max-lines do ESLint aplica a TS/JS: a regra não
 * funciona com a linguagem CSS do @eslint/css. Conta como o max-lines, com linhas em branco e
 * comentários. Sem argumentos confere todo .css versionado; o lint-staged passa só os staged.
 * Uso: `bun scripts/check-css-lines.ts [arquivos...]`.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { MAX_FILE_LINES } from './max-lines.js';

const listTrackedCss = () =>
  execFileSync('git', ['ls-files', '*.css'], { encoding: 'utf-8' }).split('\n').filter(Boolean);

const countLines = (file: string) => {
  const lines = readFileSync(file, 'utf-8').split(/\r?\n/);
  return lines.at(-1) === '' ? lines.length - 1 : lines.length;
};

const files = process.argv.length > 2 ? process.argv.slice(2) : listTrackedCss();
const oversized = files.map(file => ({ file, lines: countLines(file) })).filter(({ lines }) => lines > MAX_FILE_LINES);

for (const { file, lines } of oversized) {
  console.error(`${file}: ${lines} linhas, o máximo é ${MAX_FILE_LINES}`);
}
if (oversized.length > 0) {
  process.exit(1);
}
console.log(`check-css-lines: ${files.length} arquivos .css dentro de ${MAX_FILE_LINES} linhas`);
