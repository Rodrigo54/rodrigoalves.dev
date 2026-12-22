/**
 * Gera os screenshots do site.webmanifest (o largo também aparece no README) a partir do build publicado
 * (dist/analog/public), com o Chrome instalado na máquina.
 * Rodar depois do build: `bun run screenshots`. O build seguinte leva as imagens novas para o site.
 */
import { join } from 'node:path';
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright';
import { serveBuild } from './serve-build.ts';

const OUTPUT_DIR = 'src/assets/screenshot';
const PAGE_PATH = '/blog';
const WEBP_QUALITY = 90;
/** Mesmo decodificadas, as miniaturas ainda levam um instante para serem desenhadas. */
const PAINT_WAIT_MS = 2000;

/** Tela × densidade dá a medida declarada em `sizes` no manifesto: 1920x911 e 1290x2796. */
const SCREENS: Record<string, BrowserContextOptions> = {
  wide: { viewport: { width: 1920, height: 911 }, deviceScaleFactor: 1 },
  narrow: { viewport: { width: 430, height: 932 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};

/** Uma imagem quebrada sairia no screenshot sem aviso: aqui ela interrompe a geração. */
const waitForContent = async (page: Page) => {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode()));
  });
};

const saveScreenshot = async (browser: Browser, origin: string, name: string) => {
  const context = await browser.newContext({ ...SCREENS[name], colorScheme: 'dark', reducedMotion: 'reduce' });
  const page = await context.newPage();
  const response = await page.goto(`${origin}${PAGE_PATH}`, { waitUntil: 'networkidle' });
  if (!response?.ok()) {
    throw new Error(`${PAGE_PATH} não existe no build: rode "bun run build" antes.`);
  }
  await waitForContent(page);
  await page.waitForTimeout(PAINT_WAIT_MS);
  const path = join(OUTPUT_DIR, `${name}.webp`);
  await page.screenshot({ path, type: 'webp', quality: WEBP_QUALITY });
  console.log(`Screenshot salvo em ${path}`);
};

const server = serveBuild();
try {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await Promise.all(Object.keys(SCREENS).map(name => saveScreenshot(browser, server.url.origin, name)));
  } finally {
    await browser.close();
  }
} finally {
  server.stop(true);
}
