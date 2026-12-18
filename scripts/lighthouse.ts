/**
 * Roda o Lighthouse no build publicado (dist/analog/public) e falha se alguma nota cair em relação à
 * baseline versionada. Uma execução por página em cada perfil (mobile e desktop), sem mediana: cada
 * combinação de página, perfil e categoria é comparada sozinha.
 * O "último post" é comparado pelo papel, não pelo slug: um post novo herda a baseline do anterior.
 * A CPU do mobile é calibrada pela máquina, como no PageSpeed Insights: o desktop roda primeiro, mede o
 * benchmarkIndex e o mobile desacelera até um celular de referência, em vez dos 4x fixos do Lighthouse,
 * que num runner fraco do CI simulam um celular bem mais lento que o real.
 * Também grava em badges/ do build um JSON por categoria, no formato endpoint do shields.io, com a
 * menor nota mobile entre as páginas: o deploy publica e os badges do README leem do site.
 * Rodar depois do build: `bun scripts/lighthouse.ts`; `--update-baseline` grava as notas atuais.
 */
import { gzipSync } from 'bun';
import * as chromeLauncher from 'chrome-launcher';
import matter from 'gray-matter';
import lighthouse, { type Flags } from 'lighthouse';
import { throttling } from 'lighthouse/core/config/constants.js';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { appendFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PUBLIC_DIR } from '../plugins/analog-sw.ts';

const BASELINE_FILE = 'lighthouse-baseline.json';
const CONTENT_DIR = 'src/content';
/** Pontos que uma nota pode cair abaixo da baseline sem falhar. */
const TOLERANCE_POINTS = 2;
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'] as const;
/** O desktop vem primeiro: o benchmarkIndex dele calibra a CPU do mobile da mesma página. */
const PROFILES = { desktop: desktopConfig, mobile: undefined } as const;
/**
 * benchmarkIndex do celular simulado. O PageSpeed Insights simula ~1070 (índice ~1290 com 1,2x); a
 * baseline local foi gerada com ~950 (índice ~3800 com 4x).
 */
const TARGET_BENCHMARK_INDEX = 1000;
const BADGES_DIR = join(PUBLIC_DIR, 'badges');
const CATEGORY_LABELS: Record<Category, string> = {
  performance: 'performance',
  accessibility: 'acessibilidade',
  'best-practices': 'boas práticas',
  seo: 'SEO',
};
/** Faixas de cor do próprio Lighthouse: 90+ verde, 50–89 laranja, abaixo disso vermelho. */
const GOOD_SCORE = 90;
const AVERAGE_SCORE = 50;
const METRICS = {
  FCP: 'first-contentful-paint',
  LCP: 'largest-contentful-paint',
  TBT: 'total-blocking-time',
  CLS: 'cumulative-layout-shift',
  SI: 'speed-index',
} as const;
/** Tipos de texto que o Netlify entrega comprimidos; sem isso a simulação de rede pesaria bytes a mais. */
const COMPRESSIBLE = /^(text\/|application\/(javascript|json|manifest\+json)|image\/svg)/;

type Category = (typeof CATEGORIES)[number];
type Profile = keyof typeof PROFILES;
type Scores = Record<Category, number>;
type Results = Record<string, Record<Profile, Scores>>;

/** Contexto de cada execução, para explicar a nota: não entra na baseline. */
interface RunInfo {
  role: string;
  profile: Profile;
  benchmarkIndex: number;
  cpuSlowdown: number;
  metrics: Record<keyof typeof METRICS, string>;
}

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

const getCpuSlowdown = (benchmarkIndex: number) =>
  Math.max(1, Math.round((benchmarkIndex / TARGET_BENCHMARK_INDEX) * 10) / 10);

const getMobileFlags = (flags: Flags, cpuSlowdownMultiplier: number): Flags => ({
  ...flags,
  throttling: { ...throttling.mobileSlow4G, cpuSlowdownMultiplier },
});

const measurePages = async (origin: string, pages: Page[]) => {
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new'] });
  const flags: Flags = { port: chrome.port, output: 'json', logLevel: 'error' };
  const results: Results = {};
  const runs: RunInfo[] = [];
  try {
    for (const { role, path } of pages) {
      results[role] = {} as Record<Profile, Scores>;
      let cpuSlowdown = 1;
      for (const [profile, config] of Object.entries(PROFILES) as [Profile, typeof desktopConfig | undefined][]) {
        const runFlags = profile === 'mobile' ? getMobileFlags(flags, cpuSlowdown) : flags;
        const result = await lighthouse(`${origin}${path}`, runFlags, config);
        if (!result) {
          throw new Error(`O Lighthouse não devolveu resultado para ${path} (${profile})`);
        }
        const { categories, audits, environment } = result.lhr;
        results[role][profile] = Object.fromEntries(
          CATEGORIES.map(category => [category, Math.round((categories[category].score ?? 0) * 100)]),
        ) as Scores;
        const metrics = Object.fromEntries(
          Object.entries(METRICS).map(([name, id]) => [name, audits[id].displayValue ?? '']),
        ) as RunInfo['metrics'];
        runs.push({ role, profile, benchmarkIndex: environment.benchmarkIndex, cpuSlowdown, metrics });
        if (profile === 'desktop') {
          cpuSlowdown = getCpuSlowdown(environment.benchmarkIndex);
        }
      }
    }
  } finally {
    chrome.kill();
  }
  return { results, runs };
};

/** No GitHub Actions, as notas e as métricas também vão para o resumo da execução. */
const writeStepSummary = (results: Results, runs: RunInfo[]) => {
  const summaryFile = process.env['GITHUB_STEP_SUMMARY'];
  if (!summaryFile) {
    return;
  }
  const lines = [
    '## Lighthouse',
    '',
    '| página | perfil | índice da CPU | desaceleração | perf | a11y | BP | SEO | FCP | LCP | TBT | CLS | SI |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...runs.map(({ role, profile, benchmarkIndex, cpuSlowdown, metrics }) => {
      const scores = CATEGORIES.map(category => results[role][profile][category]);
      return `| ${[role, profile, benchmarkIndex, `${cpuSlowdown}x`, ...scores, ...Object.values(metrics)].join(' | ')} |`;
    }),
    '',
  ];
  appendFileSync(summaryFile, lines.join('\n'));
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

const getBadgeColor = (score: number) =>
  score >= GOOD_SCORE ? 'brightgreen' : score >= AVERAGE_SCORE ? 'orange' : 'red';

/** Um arquivo por categoria, com a pior nota mobile entre as páginas medidas. */
const writeBadges = (results: Results) => {
  mkdirSync(BADGES_DIR, { recursive: true });
  for (const category of CATEGORIES) {
    const score = Math.min(...Object.values(results).map(profiles => profiles.mobile[category]));
    const badge = {
      schemaVersion: 1,
      label: CATEGORY_LABELS[category],
      message: `${score}`,
      color: getBadgeColor(score),
    };
    writeFileSync(join(BADGES_DIR, `lighthouse-${category}.json`), `${JSON.stringify(badge)}\n`);
  }
};

const isUpdatingBaseline = process.argv.includes('--update-baseline');
const latestPostSlug = getLatestPostSlug();
const pages: Page[] = [
  { role: 'home', path: '/' },
  { role: 'about', path: '/about' },
  { role: 'latest-post', path: `/blog/${latestPostSlug}` },
];

const server = serveBuild();
let measured: Awaited<ReturnType<typeof measurePages>>;
try {
  measured = await measurePages(server.url.origin, pages);
} finally {
  server.stop(true);
}
const { results, runs } = measured;
console.table(
  runs.map(({ role, profile, benchmarkIndex, cpuSlowdown, metrics }) => ({
    role,
    profile,
    benchmarkIndex,
    cpuSlowdown,
    ...metrics,
  })),
);
writeStepSummary(results, runs);
writeBadges(results);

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
