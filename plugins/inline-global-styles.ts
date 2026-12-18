import { readdir, readFile, writeFile } from 'node:fs/promises';
import * as path from 'node:path';
import { PUBLIC_DIR } from './analog-sw.ts';

/** O <link> que o Vite gera para o CSS global (os styles do angular.json), em qualquer ordem de atributos. */
const GLOBAL_STYLESHEET_LINK = /<link\b[^>]*\brel="stylesheet"[^>]*\bhref="(\/assets\/[^"]+\.css)"[^>]*>/g;

/**
 * Troca o <link> do CSS global por um <style> com o conteúdo dele nas páginas prerenderizadas: são poucos KB
 * e assim o primeiro paint não espera uma requisição bloqueante. Precisa rodar antes do service worker, que
 * guarda o hash de cada HTML.
 *
 * O arquivo .css continua publicado: o shell offline (index.csr.html) é gerado depois e segue usando o <link>.
 */
export async function inlineGlobalStyles() {
  const publicDir = path.resolve(PUBLIC_DIR);
  const htmlFiles = (await readdir(publicDir, { recursive: true })).filter(file => file.endsWith('.html'));
  const stylesheets = new Map<string, string>();

  for (const file of htmlFiles) {
    const htmlPath = path.join(publicDir, file);
    const html = await readFile(htmlPath, 'utf8');
    const hrefs = [...html.matchAll(GLOBAL_STYLESHEET_LINK)].map(([, href]) => href);
    for (const href of hrefs) {
      if (!stylesheets.has(href)) {
        stylesheets.set(href, await readFile(path.join(publicDir, href), 'utf8'));
      }
    }
    if (hrefs.length > 0) {
      const inlined = html.replace(
        GLOBAL_STYLESHEET_LINK,
        (_, href: string) => `<style>${stylesheets.get(href)}</style>`,
      );
      await writeFile(htmlPath, inlined);
    }
  }
}
