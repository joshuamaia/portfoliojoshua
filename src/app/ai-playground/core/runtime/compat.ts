import { LocalModel, ModelDevice, ModelDtype, ORT_RUNTIME } from './model-catalog';

/** O que o navegador oferece para rodar modelos (detectado, nunca presumido) */
export interface DeviceCapabilities {
  webgpu: boolean;
  /** Recurso shader-f16 do adaptador (necessário para a variante q4f16) */
  shaderF16: boolean;
  adapter: string | null;
  wasm: boolean;
  workers: boolean;
  /** Páginas isoladas (COOP/COEP) permitem várias threads no WebAssembly; o GitHub Pages não as oferece */
  threads: boolean;
  cores: number | null;
  /** navigator.deviceMemory (aproximado, só Chromium; null quando o navegador não informa) */
  memoryGb: number | null;
  mobile: boolean;
  cacheApi: boolean;
  /** Espaço livre estimado pelo navegador para este site (MB) */
  storageFreeMb: number | null;
}

export type CompatIssue = 'no-workers' | 'no-wasm' | 'needs-webgpu' | 'low-memory' | 'mobile' | 'low-storage' | 'wasm-slow' | 'no-cache';

export interface ModelPlan {
  device: ModelDevice;
  dtype: ModelDtype;
  /** Download do modelo + arquivos auxiliares + runtime (MB) */
  downloadMb: number;
  /** Impedem o carregamento */
  blockers: CompatIssue[];
  /** Permitem, com aviso */
  warnings: CompatIssue[];
}

type NavigatorLike = {
  gpu?: { requestAdapter(): Promise<{ features: { has(f: string): boolean }; info?: { vendor?: string; architecture?: string } } | null> };
  deviceMemory?: number;
  hardwareConcurrency?: number;
  userAgent?: string;
  maxTouchPoints?: number;
  storage?: { estimate?(): Promise<{ quota?: number; usage?: number }> };
};

// #region snippet:compat
/** Detecta WebGPU (com um adaptador de verdade), WebAssembly, Workers, memória e espaço disponível */
export async function detectCapabilities(nav: NavigatorLike = navigator as unknown as NavigatorLike, scope: typeof globalThis = globalThis): Promise<DeviceCapabilities> {
  let webgpu = false;
  let shaderF16 = false;
  let adapter: string | null = null;
  try {
    const a = nav.gpu ? await nav.gpu.requestAdapter() : null;
    if (a) {
      webgpu = true;
      shaderF16 = a.features.has('shader-f16');
      adapter = [a.info?.vendor, a.info?.architecture].filter(Boolean).join(' ') || null;
    }
  } catch {
    webgpu = false;
  }
  let storageFreeMb: number | null = null;
  try {
    const e = await nav.storage?.estimate?.();
    if (e?.quota !== undefined) storageFreeMb = Math.round((e.quota - (e.usage ?? 0)) / 1e6);
  } catch {
    storageFreeMb = null;
  }
  const ua = nav.userAgent ?? '';
  return {
    webgpu,
    shaderF16,
    adapter,
    wasm: typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function',
    workers: typeof Worker !== 'undefined',
    threads: Boolean((scope as { crossOriginIsolated?: boolean }).crossOriginIsolated),
    cores: nav.hardwareConcurrency ?? null,
    memoryGb: nav.deviceMemory ?? null,
    mobile: /Android|iPhone|iPad|Mobile/i.test(ua) || (/Macintosh/.test(ua) && (nav.maxTouchPoints ?? 0) > 1),
    cacheApi: 'caches' in scope,
    storageFreeMb,
  };
}

/**
 * Escolhe dispositivo e quantização e lista o que impede ou desaconselha o download.
 * WebGPU usa q4f16 quando há shader-f16 (arquivo menor) e q4 quando não há; sem WebGPU,
 * WebAssembly com q8, só para modelos em que isso continua utilizável.
 */
export function planModel(model: LocalModel, caps: DeviceCapabilities, runtimeCached = false): ModelPlan {
  const blockers: CompatIssue[] = [];
  const warnings: CompatIssue[] = [];
  if (!caps.workers) blockers.push('no-workers');
  if (!caps.wasm) blockers.push('no-wasm');
  const device: ModelDevice = caps.webgpu ? 'webgpu' : 'wasm';
  const variant =
    device === 'webgpu' ? (model.variants.webgpu.find((v) => v.dtype !== 'q4f16' || caps.shaderF16) ?? model.variants.wasm) : model.variants.wasm;
  if (device === 'wasm' && !model.wasmAllowed) blockers.push('needs-webgpu');
  else if (device === 'wasm' && model.task === 'text-generation') warnings.push('wasm-slow');
  if (caps.memoryGb !== null && caps.memoryGb < model.recommendedMemoryGb) warnings.push('low-memory');
  if (caps.mobile && model.task === 'text-generation') warnings.push('mobile');
  if (!caps.cacheApi) warnings.push('no-cache');
  const downloadMb = Math.round(variant.sizeMb + model.extraMb + (runtimeCached ? 0 : ORT_RUNTIME.sizeMb));
  if (caps.storageFreeMb !== null && caps.storageFreeMb < downloadMb * 1.2) warnings.push('low-storage');
  return { device, dtype: variant.dtype, downloadMb, blockers, warnings };
}
// #endregion
