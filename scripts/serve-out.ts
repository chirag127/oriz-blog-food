// Tiny static server for out/ that mimics Workers static assets with
// html_handling "auto-trailing-slash" and not_found_handling "404-page".
// Strips the /blog/food base path the way assets.base_path does.
// Used by Playwright (wrangler dev needs workerd, which does not run on every host).
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.cwd(), process.argv[2] ?? 'out');
const port = Number(process.env.PORT ?? 4322);
const BASE_PATH = '/blog/food';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.bcmap': 'application/octet-stream',
  '.pfb': 'application/octet-stream',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
};

function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile();
}

function send(res: import('node:http').ServerResponse, path: string, status = 200): void {
  const headers: Record<string, string> = {
    'content-type': TYPES[extname(path)] ?? 'application/octet-stream',
  };
  res.writeHead(status, headers);
  createReadStream(path).pipe(res);
}

if (!existsSync(root)) {
  console.error(`Missing ${root}. Run pnpm build first.`);
  process.exit(1);
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const fullPath = decodeURIComponent(url.pathname);
  if (fullPath === BASE_PATH) {
    res.writeHead(307, { location: `${BASE_PATH}/` }).end();
    return;
  }
  if (!fullPath.startsWith(`${BASE_PATH}/`)) {
    send(res, join(root, '404.html'), 404);
    return;
  }
  const pathname = fullPath.slice(BASE_PATH.length);
  const target = normalize(join(root, pathname));
  if (!target.startsWith(root)) {
    res.writeHead(400).end('Bad path');
    return;
  }
  if (pathname.endsWith('/') && isFile(join(target, 'index.html'))) {
    send(res, join(target, 'index.html'));
    return;
  }
  if (isFile(target)) {
    send(res, target);
    return;
  }
  if (!pathname.endsWith('/') && isFile(join(target, 'index.html'))) {
    res.writeHead(307, { location: `${BASE_PATH}${pathname}/${url.search}` }).end();
    return;
  }
  if (isFile(`${target}.html`)) {
    send(res, `${target}.html`);
    return;
  }
  send(res, join(root, '404.html'), 404);
});
server.listen(port, '127.0.0.1', () => {
  // PORT=0 picks a free port; print the port the OS actually bound.
  const address = server.address();
  const bound = typeof address === 'object' && address ? address.port : port;
  console.log(`Serving ${root} at http://127.0.0.1:${bound}${BASE_PATH}/`);
});
