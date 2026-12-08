import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** Caminhos usuais do Chrome/Chromium; CHROME_PATH tem prioridade */
const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

export function findChrome() {
  return CANDIDATES.find((path) => existsSync(path)) ?? null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Inicia o Chrome headless e devolve um cliente mínimo do DevTools Protocol
 * (sem dependências: usa o WebSocket nativo do Node 22+).
 */
export async function launchChrome({ width = 1280, height = 900 } = {}) {
  const executable = findChrome();
  if (!executable) throw new Error('Chrome não encontrado (defina CHROME_PATH).');
  const port = 9400 + Math.floor(Math.random() * 400);
  const profile = mkdtempSync(join(tmpdir(), 'cdp-'));
  const proc = spawn(executable, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    `--window-size=${width},${height}`,
    'about:blank',
  ]);

  let target;
  for (let i = 0; i < 75 && !target; i++) {
    await sleep(200);
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      target = list.find((t) => t.type === 'page');
    } catch {}
  }
  if (!target) throw new Error('Não foi possível conectar ao Chrome.');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve));
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method && listeners.has(msg.method)) {
      listeners.get(msg.method).forEach((fn) => fn(msg.params));
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, (msg) => (msg.error ? reject(new Error(`${method}: ${msg.error.message}`)) : resolve(msg.result)));
      ws.send(JSON.stringify({ id: n, method, params }));
    });

  const on = (method, fn) => listeners.set(method, [...(listeners.get(method) ?? []), fn]);

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? 'evaluate error');
    return result.result.value;
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });

  const close = () => {
    try {
      ws.close();
    } catch {}
    proc.kill();
    // No Windows o Chrome pode ainda estar liberando arquivos; a limpeza é opcional
    setTimeout(() => {
      try {
        rmSync(profile, { recursive: true, force: true });
      } catch {}
    }, 800);
  };

  return { send, on, evaluate, close, sleep };
}

/** Navega e espera a aplicação Angular terminar de renderizar */
export async function goto(chrome, url, settle = 1200) {
  await chrome.send('Page.navigate', { url });
  for (let i = 0; i < 60; i++) {
    await chrome.sleep(150);
    const ready = await chrome
      .evaluate(`document.readyState === 'complete' && !!document.querySelector('app-root[ng-version] main router-outlet') && document.querySelectorAll('main *').length > 20`)
      .catch(() => false);
    if (ready) break;
  }
  await chrome.sleep(settle);
}
