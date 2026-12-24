/// <reference lib="webworker" />
import { compileCustomRules, detectItem, treat } from '../../core/privacy';
import { ItemDetection, PrivacyRequest, PrivacyResponse } from './data-privacy.messages';

let cachedKey: { raw: Uint8Array; key: CryptoKey } | null = null;

async function hmacKey(raw: Uint8Array): Promise<CryptoKey> {
  if (cachedKey && cachedKey.raw.length === raw.length && cachedKey.raw.every((b, i) => b === raw[i])) return cachedKey.key;
  const key = await crypto.subtle.importKey('raw', raw as BufferSource, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  cachedKey = { raw: raw.slice(), key };
  return key;
}

async function handle(req: PrivacyRequest): Promise<PrivacyResponse> {
  const t0 = performance.now();
  const compiled = compileCustomRules(req.custom);
  if (!compiled.ok) return { id: req.id, ok: false, code: 'custom-rule', index: compiled.index, message: compiled.message };
  const types = new Set(req.types);
  const props = new Set(req.properties.map((p) => p.toLowerCase()));
  const detections: ItemDetection[] = [];
  let truncated = false;
  const perItem = req.items.map((item, i) => {
    const r = detectItem(item, props, { types, custom: compiled.rules });
    truncated ||= r.truncated;
    for (const d of r.detections) detections.push({ ...d, item: i });
    return { text: item.text, detections: r.detections };
  });
  const key = await hmacKey(req.hmacKey);
  const enc = new TextEncoder();
  const hash = async (v: string) => {
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(v)));
    return Array.from(sig, (b) => b.toString(16).padStart(2, '0')).join('');
  };
  const state = structuredClone(req.state);
  const { outputs, replacements } = await treat(perItem, { strategies: req.strategies, state, hash });
  return { id: req.id, ok: true, outputs, detections, replacements, state, truncated, ms: performance.now() - t0 };
}

addEventListener('message', ({ data }: MessageEvent<PrivacyRequest>) => {
  handle(data).then(
    (res) => postMessage(res),
    // sem conteúdo do visitante na mensagem de erro
    (e: unknown) => postMessage({ id: data.id, ok: false, code: 'error', message: e instanceof Error ? e.name : 'error' } satisfies PrivacyResponse),
  );
});
