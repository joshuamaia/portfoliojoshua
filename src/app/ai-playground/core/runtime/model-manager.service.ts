import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { CacheSummary, deleteCached, readCache } from './model-cache';
import { LOCAL_MODELS, LocalModel, ModelTask, localModel } from './model-catalog';
import { DeviceCapabilities, ModelPlan, detectCapabilities, planModel } from './compat';
import { RUNTIME_BACKEND, RuntimeBackend, RuntimeEvent } from './runtime-backend';
import { ChatMessage, GenerateOptions, GenerateResult, TokenizedText } from './runtime.protocol';

/** Estados do ciclo de vida de um modelo (seção 7 da especificação) */
export type ModelStatus =
  | 'not-loaded'
  | 'checking'
  | 'awaiting-confirmation'
  | 'downloading'
  | 'initializing'
  | 'ready'
  | 'running'
  | 'cancelled'
  | 'error'
  | 'unloaded';

export interface ModelState {
  status: ModelStatus;
  plan?: ModelPlan;
  /** Bytes recebidos e esperados durante o download */
  loaded?: number;
  total?: number;
  file?: string;
  error?: string;
  /** Já estava no Cache Storage (o "download" não usa a rede) */
  cached?: boolean;
}

const IDLE: ModelState = { status: 'not-loaded' };
const LOADED: readonly ModelStatus[] = ['ready', 'running'];

// #region snippet:manager
/**
 * Gerenciador único dos modelos reais do AI Playground. Todos os laboratórios usam esta instância:
 * um modelo carregado em um aparece pronto nos outros, e nunca há duas cópias na memória.
 * Nada é baixado sem passar por prepare() (compatibilidade) e confirm() (consentimento do visitante).
 */
@Injectable({ providedIn: 'root' })
export class ModelManagerService {
  private readonly createBackend = inject(RUNTIME_BACKEND);
  private backend?: RuntimeBackend;
  private capsPromise?: Promise<DeviceCapabilities>;

  readonly capabilities = signal<DeviceCapabilities | null>(null);
  readonly states = signal<Readonly<Record<string, ModelState>>>({});
  readonly cache = signal<CacheSummary | null>(null);
  /** Tokens da resposta em andamento (streaming) */
  readonly streaming = signal('');

  /** Modelo de linguagem carregado (no máximo um por vez) */
  readonly activeLlm = computed(() => this.firstLoaded('text-generation'));
  /** Modelo de embeddings carregado */
  readonly activeEmbedder = computed(() => this.firstLoaded('feature-extraction'));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.backend?.terminate());
  }

  activeOf(task: ModelTask): LocalModel | null {
    return task === 'text-generation' ? this.activeLlm() : this.activeEmbedder();
  }

  state(modelId: string): ModelState {
    return this.states()[modelId] ?? IDLE;
  }

  /** Verifica compatibilidade e espera a confirmação do visitante */
  async prepare(modelId: string): Promise<ModelState> {
    const model = this.model(modelId);
    this.set(modelId, { status: 'checking' });
    const caps = await this.detect();
    const cache = await this.refreshCache();
    const cachedModel = cache.models.some((m) => m.modelId === modelId);
    const plan = planModel(model, caps, cache.runtimeBytes > 0);
    if (plan.blockers.length) return this.set(modelId, { status: 'error', plan, error: plan.blockers[0], cached: cachedModel });
    return this.set(modelId, { status: 'awaiting-confirmation', plan, cached: cachedModel });
  }

  /** Download (só depois da confirmação) e inicialização */
  async confirm(modelId: string): Promise<ModelState> {
    const model = this.model(modelId);
    const current = this.state(modelId);
    if (current.status !== 'awaiting-confirmation' || !current.plan) throw new Error('not-confirmable');
    const plan = current.plan;
    if (model.task === 'text-generation') {
      for (const other of this.loadedOf('text-generation')) if (other.id !== modelId) await this.unload(other.id);
    }
    this.set(modelId, { status: 'downloading', plan, cached: current.cached, loaded: 0, total: 0 });
    try {
      await this.runtime().request(
        { op: 'load', task: model.task, device: plan.device, dtype: plan.dtype, modelId, repo: model.repo, revision: model.revision },
        (e) => this.onProgress(modelId, e),
      );
      void this.refreshCache();
      return this.set(modelId, { status: 'ready', plan });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'error';
      if (this.state(modelId).status === 'cancelled') return this.state(modelId);
      return this.set(modelId, { status: 'error', plan, error: message });
    }
  }

  /** Cancela um download: o worker é encerrado e o que estava carregado é descartado */
  cancel(modelId: string): void {
    const status = this.state(modelId).status;
    if (status === 'awaiting-confirmation' || status === 'checking') {
      this.set(modelId, { status: 'cancelled' });
      return;
    }
    if (status !== 'downloading' && status !== 'initializing') return;
    this.set(modelId, { status: 'cancelled' });
    this.resetRuntime(modelId);
  }

  async unload(modelId: string): Promise<void> {
    if (!LOADED.includes(this.state(modelId).status)) return;
    await this.runtime().request({ op: 'unload', modelId }).catch(() => undefined);
    this.set(modelId, { status: 'unloaded' });
  }

  /** Geração real com streaming; o texto parcial fica em streaming() */
  async generate(modelId: string, messages: ChatMessage[], options: GenerateOptions, onToken?: (text: string) => void): Promise<GenerateResult> {
    this.ensureReady(modelId);
    this.set(modelId, { ...this.state(modelId), status: 'running' });
    this.streaming.set('');
    try {
      const result = (await this.runtime().request({ op: 'generate', modelId, messages, options }, (e) => {
        if (e.type !== 'token') return;
        this.streaming.update((s) => s + e.text);
        onToken?.(e.text);
      })) as GenerateResult;
      return result;
    } finally {
      if (this.state(modelId).status === 'running') this.set(modelId, { ...this.state(modelId), status: 'ready' });
    }
  }

  /** Interrompe a geração em andamento (o modelo continua carregado) */
  interrupt(): void {
    if (this.backend) void this.backend.request({ op: 'interrupt' });
  }

  async countChat(modelId: string, messages: ChatMessage[]): Promise<number> {
    this.ensureReady(modelId);
    return (await this.runtime().request({ op: 'count-chat', modelId, messages })) as number;
  }

  async embed(modelId: string, texts: string[]): Promise<number[][]> {
    this.ensureReady(modelId);
    return (await this.runtime().request({ op: 'embed', modelId, texts })) as number[][];
  }

  /** Tokenizador do modelo: usa o já carregado ou baixa só os arquivos do tokenizador (poucos MB) */
  async loadTokenizer(modelId: string, onProgress?: (loaded: number, total: number) => void): Promise<void> {
    const model = this.model(modelId);
    await this.runtime().request({ op: 'load-tokenizer', modelId, repo: model.repo, revision: model.revision }, (e) => {
      if (e.type === 'progress') onProgress?.(e.loaded, e.total);
    });
  }

  async tokenize(modelId: string, text: string): Promise<TokenizedText> {
    return (await this.runtime().request({ op: 'tokenize', modelId, text })) as TokenizedText;
  }

  async refreshCache(): Promise<CacheSummary> {
    let summary: CacheSummary = { models: [], runtimeBytes: 0 };
    try {
      summary = await readCache();
    } catch {
      /* Cache Storage indisponível (modo privado de alguns navegadores) */
    }
    this.cache.set(summary);
    return summary;
  }

  /** Remove os arquivos salvos de um modelo (descarrega antes, se estiver na memória) */
  async deleteFromCache(target: string): Promise<void> {
    if (target !== 'runtime') await this.unload(target);
    try {
      await deleteCached(target);
    } catch {
      /* nada salvo */
    }
    if (target !== 'runtime') this.set(target, { status: 'not-loaded' });
    await this.refreshCache();
  }

  detect(): Promise<DeviceCapabilities> {
    this.capsPromise ??= detectCapabilities().then((caps) => {
      this.capabilities.set(caps);
      return caps;
    });
    return this.capsPromise;
  }

  private onProgress(modelId: string, e: RuntimeEvent): void {
    if (e.type !== 'progress') return;
    const state = this.state(modelId);
    if (state.status !== 'downloading' && state.status !== 'initializing') return;
    const done = e.total > 0 && e.loaded >= e.total;
    this.set(modelId, { ...state, status: done ? 'initializing' : 'downloading', loaded: e.loaded, total: e.total, file: e.file });
  }

  private resetRuntime(except: string): void {
    this.backend?.terminate();
    this.backend = undefined;
    const next: Record<string, ModelState> = { ...this.states() };
    for (const [id, s] of Object.entries(next)) {
      if (id !== except && (LOADED.includes(s.status) || s.status === 'downloading' || s.status === 'initializing')) next[id] = { status: 'unloaded' };
    }
    this.states.set(next);
  }

  private ensureReady(modelId: string): void {
    const s = this.state(modelId).status;
    if (s === 'running') throw new Error('busy');
    if (s !== 'ready') throw new Error('not-loaded');
  }

  private runtime(): RuntimeBackend {
    this.backend ??= this.createBackend();
    return this.backend;
  }

  private model(id: string): LocalModel {
    const m = localModel(id);
    if (!m) throw new Error(`unknown-model:${id}`);
    return m;
  }

  private loadedOf(task: ModelTask): LocalModel[] {
    return LOCAL_MODELS.filter((m) => m.task === task && LOADED.includes(this.state(m.id).status));
  }

  private firstLoaded(task: ModelTask): LocalModel | null {
    const states = this.states();
    return LOCAL_MODELS.find((m) => m.task === task && LOADED.includes((states[m.id] ?? IDLE).status)) ?? null;
  }

  private set(modelId: string, state: ModelState): ModelState {
    this.states.update((all) => ({ ...all, [modelId]: state }));
    return state;
  }
}
// #endregion
