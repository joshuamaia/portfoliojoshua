#!/usr/bin/env node
/*
 * Gera src/assets/og-image.png (1200×630), a imagem de compartilhamento usada por
 * Open Graph e Twitter Cards. Uso: npm run og-image (requer Chrome).
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChrome } from './lib/chrome.mjs';
import { serveStatic } from './lib/static-server.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face { font-family: Inter; src: url('/assets/fonts/inter-400-800-latin.woff2') format('woff2'); font-weight: 400 800; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; font-family: Inter, sans-serif; color: #f4f6fb;
  background: radial-gradient(circle at 85% 15%, rgba(34,211,238,.25), transparent 45%),
              radial-gradient(circle at 10% 90%, rgba(139,92,246,.35), transparent 50%), #0b0d12;
  display: flex; align-items: center; gap: 56px; padding: 0 80px; }
img { width: 260px; height: 260px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 0 6px #0b0d12, 0 0 0 10px #a78bfa; }
h1 { font-size: 60px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; }
.role { margin-top: 18px; font-size: 27px; font-weight: 700; color: #c4b5fd; line-height: 1.3; }
.stack { margin-top: 18px; font-size: 21px; color: #cbd5e1; line-height: 1.4; }
.meta { margin-top: 26px; display: flex; gap: 14px; font-size: 19px; font-weight: 600; }
.meta span { padding: 8px 16px; border-radius: 999px; background: rgba(167,139,250,.16); border: 1px solid rgba(167,139,250,.4); }
</style></head><body>
<img src="/assets/joshua.jpg" alt="">
<div>
  <h1>Joshua Maia Rodrigues</h1>
  <p class="role">Tech Lead · Arquiteto de Software ·<br>Desenvolvedor Full Stack Sênior</p>
  <p class="stack">Java · Spring Boot · Angular · Microsserviços · Event-Driven Architecture</p>
  <p class="meta"><span>16 anos de experiência</span><span>joshuamr.com.br</span></p>
</div>
</body></html>`;

writeFileSync(join(root, 'src', 'og-template.tmp.html'), html);
const { server, url } = await serveStatic(join(root, 'src'));
const chrome = await launchChrome({ width: 1200, height: 630 });
try {
  await chrome.send('Page.navigate', { url: `${url}/og-template.tmp.html` });
  await chrome.sleep(1500);
  const shot = await chrome.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
  writeFileSync(join(root, 'src', 'assets', 'og-image.png'), Buffer.from(shot.data, 'base64'));
  console.log('src/assets/og-image.png gerado (1200×630).');
} finally {
  chrome.close();
  server.close();
  (await import('node:fs')).rmSync(join(root, 'src', 'og-template.tmp.html'), { force: true });
}
