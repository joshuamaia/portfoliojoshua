import { LOCAL_MODELS, LocalModel } from './model-catalog';

/** Nome do Cache Storage usado pelo Transformers.js (env.cacheKey) */
export const MODEL_CACHE = 'transformers-cache';

export interface CachedModel {
  modelId: string;
  files: number;
  bytes: number;
}

export interface CacheSummary {
  models: CachedModel[];
  runtimeBytes: number;
}

type CacheStorageLike = Pick<CacheStorage, 'open' | 'has'>;

const belongsTo = (url: string, model: LocalModel) => url.includes(`/${model.repo}/resolve/`);
const isRuntime = (url: string) => url.includes('/assets/ort/');

async function sizeOf(cache: Cache, request: Request): Promise<number> {
  const response = await cache.match(request);
  const header = Number(response?.headers.get('content-length'));
  if (Number.isFinite(header) && header > 0) return header;
  return response ? (await response.blob()).size : 0;
}

// #region snippet:cache
/** O que já está salvo neste navegador (modelos e runtime), lido do Cache Storage */
export async function readCache(storage: CacheStorageLike | undefined = globalThis.caches): Promise<CacheSummary> {
  const empty: CacheSummary = { models: [], runtimeBytes: 0 };
  if (!storage || !(await storage.has(MODEL_CACHE))) return empty;
  const cache = await storage.open(MODEL_CACHE);
  const requests = await cache.keys();
  const totals = new Map<string, CachedModel>();
  let runtimeBytes = 0;
  for (const request of requests) {
    if (isRuntime(request.url)) {
      runtimeBytes += await sizeOf(cache, request);
      continue;
    }
    const model = LOCAL_MODELS.find((m) => belongsTo(request.url, m));
    if (!model) continue;
    const entry = totals.get(model.id) ?? { modelId: model.id, files: 0, bytes: 0 };
    entry.files++;
    entry.bytes += await sizeOf(cache, request);
    totals.set(model.id, entry);
  }
  return { models: [...totals.values()], runtimeBytes };
}

/** Apaga os arquivos de um modelo (ou o runtime, com 'runtime') do Cache Storage */
export async function deleteCached(target: string, storage: CacheStorageLike | undefined = globalThis.caches): Promise<number> {
  if (!storage || !(await storage.has(MODEL_CACHE))) return 0;
  const cache = await storage.open(MODEL_CACHE);
  const model = LOCAL_MODELS.find((m) => m.id === target);
  let removed = 0;
  for (const request of await cache.keys()) {
    const match = target === 'runtime' ? isRuntime(request.url) : model ? belongsTo(request.url, model) : false;
    if (match && (await cache.delete(request))) removed++;
  }
  return removed;
}
// #endregion
