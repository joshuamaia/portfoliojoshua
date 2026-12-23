import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

/**
 * Servidor estático mínimo que imita o GitHub Pages: serve diretórios com
 * index.html e, para caminhos inexistentes, responde 404 com o 404.html
 * (ou index.html enquanto o 404.html ainda não existe).
 * Com { localHttp: true }, retira só a diretiva upgrade-insecure-requests da CSP das páginas: o WebKit a aplica
 * também a http://127.0.0.1 e troca os pedidos por HTTPS, que o servidor local não tem (uso exclusivo de testes).
 */
export function serveStatic(root, port = 0, { localHttp = false } = {}) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let path = normalize(join(root, decodeURIComponent(url.pathname)));
    if (!path.startsWith(normalize(root))) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    let status = 200;
    if (!existsSync(path)) {
      status = 404;
      path = existsSync(join(root, '404.html')) ? join(root, '404.html') : join(root, 'index.html');
    }
    const type = TYPES[extname(path)] ?? 'application/octet-stream';
    let body = readFileSync(path);
    if (localHttp && type.startsWith('text/html')) body = Buffer.from(body.toString('utf8').replace(/;\s*upgrade-insecure-requests/g, ''));
    const headers = { 'Content-Type': type, 'Cache-Control': 'max-age=600' };
    // Compressão gzip para tipos de texto, como no GitHub Pages
    if (/text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '')) {
      body = gzipSync(body);
      headers['Content-Encoding'] = 'gzip';
    }
    res.writeHead(status, headers);
    res.end(body);
  });
  return new Promise((resolve) =>
    server.listen(port, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` })),
  );
}
