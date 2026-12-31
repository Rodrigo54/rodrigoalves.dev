import { gzipSync } from 'bun';
import { join } from 'node:path';
import { PUBLIC_DIR } from '../plugins/analog-sw.ts';

/** Tipos de texto que o Netlify entrega comprimidos; sem isso a simulação de rede pesaria bytes a mais. */
const COMPRESSIBLE = /^(text\/|application\/(javascript|json|manifest\+json)|image\/svg)/;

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

/** Serve o build publicado numa porta livre. Quem chama encerra com `stop(true)`. */
export const serveBuild = () =>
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
