/**
 * Roda o Lighthouse no build publicado (dist/analog/public) e falha se alguma nota cair em relação à
 * baseline versionada. Uma execução por página em cada perfil (mobile e desktop), sem mediana: cada
 * combinação de página, perfil e categoria é comparada sozinha.
 * O "último post" é comparado pelo papel, não pelo slug: um post novo herda a baseline do anterior.
 * Rodar depois do build: `bun scripts/lighthouse.ts`; `--update-baseline` grava as notas atuais.
 */
import { gzipSync } from 'bun';
import * as chromeLauncher from 'chrome-launcher';
import matter from 'gray-matter';
import lighthouse, { type Flags } from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PUBLIC_DIR } from '../plugins/analog-sw.ts';

const BASELINE_FILE = 'lighthouse-baseline.json';
const CONTENT_DIR = 'src/content';
/** Pontos que uma nota pode cair abaixo da baseline sem falhar. */
const TOLERANCE_POINTS = 2;
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'] as const;
const PROFILES = { mobile: undefined, desktop: desktopConfig } as const;
/** Tipos de texto que o Netlify entrega comprimidos; sem isso a simulação de rede pesaria bytes a mais. */
const COMPRESSIBLE = /^(text\/|application\/(javascript|json|manifest\+json)|image\/svg)/;

type Category = (typeof CATEGORIES)[number];
type Profile = keyof typeof PROFILES;
type Scores = Record<Category, number>;
type Results = Record<string, Record<Profile, Scores>>;

interface Baseline {
  latestPostSlug: string;
  pages: Results;
}

interface Page {
  role: string;
  path: string;
}

const getLatestPostSlug = (): string => {
  const posts = readdirSync(CONTENT_DIR)
    .filter(file => file.endsWith('.md'))
    .map(file => matter(readFileSync(join(CONTENT_DIR, file), 'utf-8')).data)
    .filter(data => data['draft'] !== true)
    .toSorted((a, b) => new Date(b['createAt']).getTime() - new Date(a['createAt']).getTime());
  return posts[0]['slug'];
};

/** Mesmo mapeamento do Netlify para o build com autoSubfolderIndex: false (/blog → blog.html). */
const resolveFile = async (pathname: string) => {
  const candidates = pathname === '/' ? ['index.html'] : [pathname, `${pathname}.html`];
  for (const candidate of candidates) {
    const file = Bun.file(join(PUBLIC_DIR, decodeURIComponent(candidate)));
    if (await file.exists()) {
      return file;
    }
  }
  return undefined;
};

const serveBuild = () =>
  Bun.serve({
    port: 0,
    async fetch(request) {
      const file = await resolveFile(new URL(request.url).pathname);
      if (!file) {
        return new Response('Not found', { status: 404 });
      }
      const acceptsGzip = request.headers.get('accept-encoding')?.includes('gzip');
      if (!acceptsGzip || !COMPRESSIBLE.test(file.type)) {
        return new Response(file);
      }
      const body = gzipSync(new Uint8Array(await file.arrayBuffer()));
      return new Response(body, { headers: { 'content-type': file.type, 'content-encoding': 'gzip' } });
    },
  });

const measurePages = async (origin: string, pages: Page[]): Promise<Results> => {
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new'] });
  const flags: Flags = { port: chrome.port, output: 'json', logLevel: 'error' };
  const results: Results = {};
  try {
    for (const { role, path } of pages) {
      results[role] = {} as Record<Profile, Scores>;
      for (const [profile, config] of Object.entries(PROFILES) as [Profile, typeof desktopConfig | undefined][]) {
        const result = await lighthouse(`${origin}${path}`, flags, config);
        if (!result) {
          throw new Error(`O Lighthouse não devolveu resultado para ${path} (${profile})`);
        }
        const { categories } = result.lhr;
        results[role][profile] = Object.fromEntries(
          CATEGORIES.map(category => [category, Math.round((categories[category].score ?? 0) * 100)]),
        ) as Scores;
      }
    }
  } finally {
    chrome.kill();
  }
  return results;
};

/** Imprime a tabela e devolve as linhas que caíram além da tolerância. */
const compareWithBaseline = (results: Results, baseline: Baseline | undefined): string[] => {
  const regressions: string[] = [];
  const rows = Object.entries(results).flatMap(([role, profiles]) =>
    Object.entries(profiles).flatMap(([profile, scores]) =>
      CATEGORIES.map(category => {
        const current = scores[category];
        const expected = baseline?.pages[role]?.[profile as Profile]?.[category];
        const hasDropped = expected !== undefined && current < expected - TOLERANCE_POINTS;
        if (hasDropped) {
          regressions.push(`${role} ${profile} ${category}: ${expected} → ${current}`);
        }
        const delta = expected === undefined ? '' : current - expected;
        return { role, profile, category, baseline: expected ?? '', current, delta, status: hasDropped ? 'CAIU' : '' };
      }),
    ),
  );
  console.table(rows);
  return regressions;
};

const isUpdatingBaseline = process.argv.includes('--update-baseline');
const latestPostSlug = getLatestPostSlug();
const pages: Page[] = [
  { role: 'home', path: '/' },
  { role: 'about', path: '/about' },
  { role: 'latest-post', path: `/blog/${latestPostSlug}` },
];

const server = serveBuild();
let results: Results;
try {
  results = await measurePages(server.url.origin, pages);
} finally {
  server.stop(true);
}

const baselineText = await Bun.file(BASELINE_FILE)
  .text()
  .catch(() => undefined);
const baseline: Baseline | undefined = baselineText ? JSON.parse(baselineText) : undefined;
console.log(`Último post: ${latestPostSlug} (baseline: ${baseline?.latestPostSlug ?? 'nenhuma'})`);
const regressions = compareWithBaseline(results, baseline);

if (isUpdatingBaseline) {
  writeFileSync(BASELINE_FILE, `${JSON.stringify({ latestPostSlug, pages: results }, null, 2)}\n`);
  console.log(`Baseline gravada em ${BASELINE_FILE}`);
} else if (!baseline) {
  console.error(`Sem ${BASELINE_FILE}: gere com --update-baseline`);
  process.exit(1);
} else if (regressions.length > 0) {
  console.error(`Notas abaixo da baseline (tolerância de ${TOLERANCE_POINTS}):\n${regressions.join('\n')}`);
  process.exit(1);
}
