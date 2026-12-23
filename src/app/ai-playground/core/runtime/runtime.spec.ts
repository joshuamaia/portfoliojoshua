import { TestBed } from '@angular/core/testing';
import { DeviceCapabilities, detectCapabilities, planModel } from './compat';
import { MODEL_CACHE, deleteCached, readCache } from './model-cache';
import { CAPABILITIES, LOCAL_MODELS, MODEL_HOST, ORT_RUNTIME, localModel, modelsFor } from './model-catalog';
import { ModelManagerService } from './model-manager.service';
import { RUNTIME_BACKEND, RuntimeBackend, RuntimeEvent, RuntimeOp } from './runtime-backend';
import { GenerateResult } from './runtime.protocol';

const caps = (over: Partial<DeviceCapabilities> = {}): DeviceCapabilities => ({
  webgpu: true,
  shaderF16: true,
  adapter: 'fake',
  wasm: true,
  workers: true,
  threads: false,
  cores: 8,
  memoryGb: 16,
  mobile: false,
  cacheApi: true,
  storageFreeMb: 100_000,
  ...over,
});

const model = (id: string) => {
  const m = localModel(id);
  if (!m) throw new Error(`modelo ausente no catálogo: ${id}`);
  return m;
};

// Hosts aceitos pelo worker (cópia da allowlist de model-runtime.worker.ts, que não pode ser importado aqui)
const ALLOWED_HOSTS = [/^https:\/\/huggingface\.co\//, /^https:\/\/([a-z0-9-]+\.)+hf\.co\//, /^https:\/\/([a-z0-9-]+\.)+huggingface\.co\//];

describe('AI Playground runtime: catálogo de modelos', () => {
  it('cada modelo tem revisão fixada de 40 hex, licença, tarefa e host permitido; ids únicos', () => {
    expect(LOCAL_MODELS.length).toBeGreaterThan(0);
    expect(new Set(LOCAL_MODELS.map((m) => m.id)).size).toBe(LOCAL_MODELS.length);
    expect(new Set(LOCAL_MODELS.map((m) => m.repo)).size).toBe(LOCAL_MODELS.length);
    for (const m of LOCAL_MODELS) {
      expect(m.revision).withContext(m.id).toMatch(/^[0-9a-f]{40}$/);
      expect(m.license.trim().length).withContext(m.id).toBeGreaterThan(0);
      expect(ALLOWED_HOSTS.some((re) => re.test(m.licenseUrl))).withContext(m.id).toBeTrue();
      expect(['text-generation', 'feature-extraction']).withContext(m.id).toContain(m.task);
      expect(ALLOWED_HOSTS.some((re) => re.test(`${MODEL_HOST}/${m.repo}/resolve/${m.revision}/config.json`))).withContext(m.id).toBeTrue();
      expect(m.repo).withContext(m.id).toMatch(/^[\w.-]+\/[\w.-]+$/);
      expect(m.variants.webgpu.length).withContext(m.id).toBeGreaterThan(0);
      expect(m.variants.wasm.sizeMb).withContext(m.id).toBeGreaterThan(0);
      expect(m.contextTokens).withContext(m.id).toBeGreaterThan(0);
      if (m.task === 'feature-extraction') expect(m.dimensions).withContext(m.id).toBeGreaterThan(0);
      expect(m.description.pt.length && m.description.en.length).withContext(m.id).toBeGreaterThan(0);
    }
  });

  it('localModel e modelsFor consultam o catálogo', () => {
    expect(localModel('smollm2-135m')?.task).toBe('text-generation');
    expect(localModel('inexistente')).toBeUndefined();
    expect(modelsFor('feature-extraction').every((m) => m.task === 'feature-extraction')).toBeTrue();
    expect(modelsFor('text-generation').length + modelsFor('feature-extraction').length).toBe(LOCAL_MODELS.length);
  });
});

describe('AI Playground runtime: compatibilidade (planModel)', () => {
  it('com WebGPU e shader-f16 escolhe q4f16 e soma modelo + auxiliares + runtime', () => {
    const m = model('smollm2-135m');
    const plan = planModel(m, caps());
    expect(plan.device).toBe('webgpu');
    expect(plan.dtype).toBe('q4f16');
    expect(plan.blockers).toEqual([]);
    expect(plan.warnings).toEqual([]);
    expect(plan.downloadMb).toBe(Math.round(118 + m.extraMb + ORT_RUNTIME.sizeMb));
    expect(planModel(m, caps(), true).downloadMb).toBe(Math.round(118 + m.extraMb));
  });

  it('Qwen2.5 usa q4 no WebGPU mesmo com shader-f16 (q4f16 gerou texto sem sentido nos testes)', () => {
    const qwen = model('qwen2.5-0.5b');
    expect(qwen.variants.webgpu.map((v) => v.dtype)).toEqual(['q4']);
    expect(planModel(qwen, caps()).dtype).toBe('q4');
  });

  it('capacidades verificadas: só nos modelos de texto, todas as tarefas declaradas e níveis válidos', () => {
    for (const m of LOCAL_MODELS) {
      if (m.task === 'feature-extraction') {
        expect(m.verified).withContext(m.id).toBeUndefined();
        continue;
      }
      expect(Object.keys(m.verified ?? {}).sort()).withContext(m.id).toEqual([...CAPABILITIES].sort());
      for (const level of Object.values(m.verified!)) expect(['ok', 'weak', 'fail', 'untested']).toContain(level);
    }
    // o único modelo que respondeu bem em português nos testes
    expect(modelsFor('text-generation').filter((m) => m.verified?.['chat-pt'] === 'ok').map((m) => m.id)).toEqual(['qwen2.5-0.5b']);
  });

  it('com WebGPU sem shader-f16 cai para q4', () => {
    const plan = planModel(model('qwen2.5-0.5b'), caps({ shaderF16: false }));
    expect(plan.device).toBe('webgpu');
    expect(plan.dtype).toBe('q4');
    expect(plan.blockers).toEqual([]);
  });

  it('sem WebGPU usa WebAssembly q8; bloqueia modelos que exigem WebGPU e avisa lentidão nos LLMs', () => {
    const noGpu = caps({ webgpu: false, shaderF16: false, adapter: null });
    const small = planModel(model('smollm2-135m'), noGpu);
    expect(small.device).toBe('wasm');
    expect(small.dtype).toBe('q8');
    expect(small.blockers).toEqual([]);
    expect(small.warnings).toContain('wasm-slow');
    const qwen = planModel(model('qwen2.5-0.5b'), noGpu);
    expect(qwen.blockers).toEqual(['needs-webgpu']);
    expect(qwen.warnings).not.toContain('wasm-slow');
    const embed = planModel(model('minilm-l6'), noGpu);
    expect(embed.blockers).toEqual([]);
    expect(embed.warnings).not.toContain('wasm-slow');
  });

  it('sem Workers ou sem WebAssembly há bloqueios', () => {
    expect(planModel(model('minilm-l6'), caps({ workers: false })).blockers).toEqual(['no-workers']);
    expect(planModel(model('minilm-l6'), caps({ wasm: false })).blockers).toEqual(['no-wasm']);
    expect(planModel(model('minilm-l6'), caps({ workers: false, wasm: false, webgpu: false })).blockers).toEqual(['no-workers', 'no-wasm']);
  });

  it('avisa memória baixa, celular (só LLM), sem Cache API e pouco espaço', () => {
    const qwen = model('qwen2.5-0.5b');
    expect(planModel(qwen, caps({ memoryGb: 4 })).warnings).toContain('low-memory');
    expect(planModel(qwen, caps({ memoryGb: null })).warnings).not.toContain('low-memory');
    expect(planModel(qwen, caps({ memoryGb: qwen.recommendedMemoryGb })).warnings).not.toContain('low-memory');
    expect(planModel(qwen, caps({ mobile: true })).warnings).toContain('mobile');
    expect(planModel(model('minilm-l6'), caps({ mobile: true })).warnings).not.toContain('mobile');
    expect(planModel(qwen, caps({ cacheApi: false })).warnings).toContain('no-cache');
    const plan = planModel(qwen, caps({ storageFreeMb: 100 }));
    expect(plan.warnings).toContain('low-storage');
    expect(plan.blockers).toEqual([]);
    expect(planModel(qwen, caps({ storageFreeMb: null })).warnings).not.toContain('low-storage');
  });

  it('todo modelo do catálogo recebe um plano coerente em todos os cenários', () => {
    const scenarios = [caps(), caps({ shaderF16: false }), caps({ webgpu: false, shaderF16: false }), caps({ memoryGb: 1, mobile: true })];
    for (const m of LOCAL_MODELS)
      for (const c of scenarios) {
        const p = planModel(m, c);
        expect(p.device).toBe(c.webgpu ? 'webgpu' : 'wasm');
        expect(p.downloadMb).toBeGreaterThan(0);
        const dtypes = c.webgpu ? m.variants.webgpu.map((v) => v.dtype) : [m.variants.wasm.dtype];
        expect(dtypes).withContext(m.id).toContain(p.dtype);
      }
  });
});

describe('AI Playground runtime: detecção (detectCapabilities)', () => {
  const scope = (over: Record<string, unknown> = {}) => ({ ...over }) as unknown as typeof globalThis;

  it('detecta WebGPU com adaptador, shader-f16, memória, núcleos, espaço e isolamento', async () => {
    const c = await detectCapabilities(
      {
        gpu: { requestAdapter: async () => ({ features: { has: (f: string) => f === 'shader-f16' }, info: { vendor: 'acme', architecture: 'rdna' } }) },
        deviceMemory: 8,
        hardwareConcurrency: 12,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/140',
        maxTouchPoints: 0,
        storage: { estimate: async () => ({ quota: 5e9, usage: 1e9 }) },
      },
      scope({ crossOriginIsolated: true, caches: {} }),
    );
    expect(c.webgpu).toBeTrue();
    expect(c.shaderF16).toBeTrue();
    expect(c.adapter).toBe('acme rdna');
    expect(c.memoryGb).toBe(8);
    expect(c.cores).toBe(12);
    expect(c.storageFreeMb).toBe(4000);
    expect(c.threads).toBeTrue();
    expect(c.cacheApi).toBeTrue();
    expect(c.mobile).toBeFalse();
    expect(c.wasm).toBeTrue();
    expect(c.workers).toBeTrue();
  });

  it('sem gpu, adaptador nulo ou erro: sem WebGPU; campos ausentes ficam null', async () => {
    const none = await detectCapabilities({}, scope());
    expect(none.webgpu).toBeFalse();
    expect(none.adapter).toBeNull();
    expect(none.memoryGb).toBeNull();
    expect(none.cores).toBeNull();
    expect(none.storageFreeMb).toBeNull();
    expect(none.threads).toBeFalse();
    expect(none.cacheApi).toBeFalse();
    const nullAdapter = await detectCapabilities({ gpu: { requestAdapter: async () => null } }, scope());
    expect(nullAdapter.webgpu).toBeFalse();
    const throws = await detectCapabilities(
      { gpu: { requestAdapter: () => Promise.reject(new Error('x')) }, storage: { estimate: () => Promise.reject(new Error('y')) } },
      scope(),
    );
    expect(throws.webgpu).toBeFalse();
    expect(throws.storageFreeMb).toBeNull();
    const noF16 = await detectCapabilities({ gpu: { requestAdapter: async () => ({ features: { has: () => false } }) } }, scope());
    expect(noF16.webgpu).toBeTrue();
    expect(noF16.shaderF16).toBeFalse();
    expect(noF16.adapter).toBeNull();
  });

  it('reconhece celulares e iPad com user agent de Mac', async () => {
    expect((await detectCapabilities({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)' }, scope())).mobile).toBeTrue();
    expect((await detectCapabilities({ userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile' }, scope())).mobile).toBeTrue();
    expect((await detectCapabilities({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', maxTouchPoints: 5 }, scope())).mobile).toBeTrue();
    expect((await detectCapabilities({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', maxTouchPoints: 0 }, scope())).mobile).toBeFalse();
  });
});

/** Cache Storage falso: guarda pares URL → Response */
function fakeStorage(entries: { url: string; body: string; length?: number }[], exists = true) {
  const store = new Map(entries.map((e) => [e.url, e]));
  const cache = {
    keys: async () => [...store.keys()].map((u) => new Request(u)),
    match: async (r: Request) => {
      const e = store.get(r.url);
      if (!e) return undefined;
      return new Response(e.body, e.length ? { headers: { 'content-length': String(e.length) } } : undefined);
    },
    delete: async (r: Request) => store.delete(r.url),
  };
  const opened: string[] = [];
  const storage = {
    has: async (name: string) => exists && name === MODEL_CACHE,
    open: async (name: string) => {
      opened.push(name);
      return cache as unknown as Cache;
    },
  };
  return { storage, store, opened };
}

describe('AI Playground runtime: Cache Storage', () => {
  const small = model('smollm2-135m');
  const mini = model('minilm-l6');
  const url = (repo: string, file: string) => `${MODEL_HOST}/${repo}/resolve/abc/${file}`;
  const entries = () => [
    { url: url(small.repo, 'onnx/model_q4f16.onnx'), body: 'x', length: 1000 },
    { url: url(small.repo, 'tokenizer.json'), body: 'abcde' },
    { url: url(mini.repo, 'onnx/model_quantized.onnx'), body: 'y', length: 300 },
    { url: 'http://localhost/assets/ort/ort-wasm.wasm', body: 'z', length: 2000 },
    { url: 'https://example.com/outro/arquivo.bin', body: 'w', length: 9999 },
  ];

  it('readCache soma arquivos e bytes por modelo e do runtime, ignorando o resto', async () => {
    const { storage, opened } = fakeStorage(entries());
    const summary = await readCache(storage);
    expect(opened).toEqual([MODEL_CACHE]);
    expect(summary.runtimeBytes).toBe(2000);
    const byId = Object.fromEntries(summary.models.map((m) => [m.modelId, m]));
    expect(byId[small.id]).toEqual({ modelId: small.id, files: 2, bytes: 1005 });
    expect(byId[mini.id]).toEqual({ modelId: mini.id, files: 1, bytes: 300 });
    expect(summary.models.length).toBe(2);
  });

  it('readCache sem Cache Storage ou sem o cache do Transformers.js devolve vazio', async () => {
    expect(await readCache(undefined)).toEqual({ models: [], runtimeBytes: 0 });
    const { storage, opened } = fakeStorage(entries(), false);
    expect(await readCache(storage)).toEqual({ models: [], runtimeBytes: 0 });
    expect(opened).toEqual([]);
  });

  it('deleteCached apaga só os arquivos do alvo (modelo ou runtime)', async () => {
    const { storage, store } = fakeStorage(entries());
    expect(await deleteCached(small.id, storage)).toBe(2);
    expect([...store.keys()].some((u) => u.includes(small.repo))).toBeFalse();
    expect(store.size).toBe(3);
    expect(await deleteCached('runtime', storage)).toBe(1);
    expect(store.size).toBe(2);
    expect(await deleteCached('desconhecido', storage)).toBe(0);
    expect(store.size).toBe(2);
    expect(await deleteCached(small.id, undefined)).toBe(0);
    expect(await deleteCached(small.id, fakeStorage(entries(), false).storage)).toBe(0);
  });
});

/** Motor falso: registra pedidos e responde conforme o teste mandar */
class FakeBackend implements RuntimeBackend {
  readonly requests: RuntimeOp[] = [];
  terminated = 0;
  handler: (op: RuntimeOp, onEvent?: (e: RuntimeEvent) => void) => Promise<unknown> = async (op) => (op.op === 'load' ? true : undefined);
  private readonly pending: ((e: Error) => void)[] = [];

  request(op: RuntimeOp, onEvent?: (event: RuntimeEvent) => void): Promise<unknown> {
    this.requests.push(op);
    return new Promise((resolve, reject) => {
      const settle = () => {
        const i = this.pending.indexOf(reject);
        if (i >= 0) this.pending.splice(i, 1);
      };
      this.pending.push(reject);
      this.handler(op, onEvent).then(
        (v) => {
          settle();
          resolve(v);
        },
        (e: unknown) => {
          settle();
          reject(e);
        },
      );
    });
  }

  terminate(): void {
    this.terminated++;
    for (const reject of this.pending.splice(0)) reject(new Error('cancelled'));
  }

  ops(): string[] {
    return this.requests.map((r) => r.op);
  }
}

describe('AI Playground runtime: ModelManagerService', () => {
  let backends: FakeBackend[];
  let factory: jasmine.Spy<() => RuntimeBackend>;
  let manager: ModelManagerService;
  const backend = () => backends[backends.length - 1];

  const setup = (c: DeviceCapabilities = caps()) => {
    backends = [];
    factory = jasmine.createSpy('createBackend').and.callFake(() => {
      const b = new FakeBackend();
      backends.push(b);
      return b;
    });
    TestBed.configureTestingModule({ providers: [{ provide: RUNTIME_BACKEND, useValue: factory }] });
    manager = TestBed.inject(ModelManagerService);
    spyOn(manager, 'detect').and.resolveTo(c);
    spyOn(manager, 'refreshCache').and.callFake(async () => {
      const summary = { models: [], runtimeBytes: 0 };
      manager.cache.set(summary);
      return summary;
    });
  };

  const load = async (id: string) => {
    await manager.prepare(id);
    return manager.confirm(id);
  };

  it('começa sem nada carregado e não cria o motor', () => {
    setup();
    expect(manager.state('smollm2-135m')).toEqual({ status: 'not-loaded' });
    expect(manager.activeLlm()).toBeNull();
    expect(manager.activeEmbedder()).toBeNull();
    manager.interrupt();
    expect(factory).not.toHaveBeenCalled();
  });

  it('prepare verifica compatibilidade e espera confirmação sem pedir nada ao motor', async () => {
    setup();
    const s = await manager.prepare('smollm2-135m');
    expect(s.status).toBe('awaiting-confirmation');
    expect(s.plan?.device).toBe('webgpu');
    expect(s.plan?.dtype).toBe('q4f16');
    expect(s.cached).toBeFalse();
    expect(manager.state('smollm2-135m').status).toBe('awaiting-confirmation');
    expect(factory).not.toHaveBeenCalled();
  });

  it('prepare com bloqueio vai para erro com o código do bloqueio e não baixa', async () => {
    setup(caps({ webgpu: false, shaderF16: false }));
    const s = await manager.prepare('qwen2.5-0.5b');
    expect(s.status).toBe('error');
    expect(s.error).toBe('needs-webgpu');
    await expectAsync(manager.confirm('qwen2.5-0.5b')).toBeRejectedWithError('not-confirmable');
    expect(factory).not.toHaveBeenCalled();
  });

  it('confirm sem prepare é recusado; modelo desconhecido gera erro', async () => {
    setup();
    await expectAsync(manager.confirm('smollm2-135m')).toBeRejectedWithError('not-confirmable');
    await expectAsync(manager.prepare('nao-existe')).toBeRejectedWithError('unknown-model:nao-existe');
    expect(factory).not.toHaveBeenCalled();
  });

  it('confirm baixa com o plano, passa por downloading → initializing → ready', async () => {
    setup();
    await manager.prepare('smollm2-135m');
    const seen: string[] = [];
    let finish!: () => void;
    let emit!: (e: RuntimeEvent) => void;
    // O motor só é criado no confirm
    await manager.confirm('smollm2-135m');
    expect(factory).toHaveBeenCalledTimes(1);
    expect(manager.state('smollm2-135m').status).toBe('ready');
    const load = backend().requests[0];
    expect(load).toEqual({ op: 'load', task: 'text-generation', device: 'webgpu', dtype: 'q4f16', modelId: 'smollm2-135m', repo: model('smollm2-135m').repo, revision: model('smollm2-135m').revision });
    expect(manager.activeLlm()?.id).toBe('smollm2-135m');
    expect(manager.activeOf('text-generation')?.id).toBe('smollm2-135m');

    // Progresso: um embedder no mesmo motor, com eventos controlados
    backend().handler = (op, onEvent) =>
      new Promise((resolve) => {
        emit = (e) => {
          onEvent?.(e);
          seen.push(manager.state('minilm-l6').status);
        };
        finish = () => resolve(true);
      });
    await manager.prepare('minilm-l6');
    const p2 = manager.confirm('minilm-l6');
    await new Promise((r) => setTimeout(r));
    expect(manager.state('minilm-l6').status).toBe('downloading');
    emit({ type: 'progress', loaded: 10, total: 100, file: 'model.onnx' });
    expect(manager.state('minilm-l6')).toEqual(jasmine.objectContaining({ status: 'downloading', loaded: 10, total: 100, file: 'model.onnx' }));
    emit({ type: 'token', text: 'ignorado' });
    emit({ type: 'progress', loaded: 100, total: 100, file: 'model.onnx' });
    expect(seen).toEqual(['downloading', 'downloading', 'initializing']);
    finish();
    expect((await p2).status).toBe('ready');
    expect(manager.activeEmbedder()?.id).toBe('minilm-l6');
    expect(manager.activeLlm()?.id).toBe('smollm2-135m');
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('carregar outro LLM descarrega o anterior (no máximo um por vez)', async () => {
    setup();
    await load('smollm2-135m');
    await load('smollm2-360m');
    expect(backend().ops()).toEqual(['load', 'unload', 'load']);
    expect(backend().requests[1]).toEqual({ op: 'unload', modelId: 'smollm2-135m' });
    expect(manager.state('smollm2-135m').status).toBe('unloaded');
    expect(manager.activeLlm()?.id).toBe('smollm2-360m');
  });

  it('erro no carregamento vira estado de erro com a mensagem', async () => {
    setup();
    await manager.prepare('minilm-l6');
    factory.and.callFake(() => {
      const b = new FakeBackend();
      b.handler = () => Promise.reject(new Error('fetch-failed'));
      backends.push(b);
      return b;
    });
    const s = await manager.confirm('minilm-l6');
    expect(s.status).toBe('error');
    expect(s.error).toBe('fetch-failed');
    expect(s.plan).toBeDefined();
    expect(manager.activeEmbedder()).toBeNull();
  });

  it('rejeição sem Error vira "error"', async () => {
    setup();
    await manager.prepare('minilm-l6');
    factory.and.callFake(() => {
      const b = new FakeBackend();
      b.handler = () => Promise.reject('texto');
      backends.push(b);
      return b;
    });
    expect((await manager.confirm('minilm-l6')).error).toBe('error');
  });

  it('cancelar antes da confirmação não toca no motor; durante o download encerra o motor', async () => {
    setup();
    await manager.prepare('smollm2-135m');
    manager.cancel('smollm2-135m');
    expect(manager.state('smollm2-135m').status).toBe('cancelled');
    expect(factory).not.toHaveBeenCalled();
    manager.cancel('minilm-l6'); // not-loaded: nada acontece
    expect(manager.state('minilm-l6').status).toBe('not-loaded');

    // Embedder já pronto num motor, depois um LLM em download é cancelado
    await load('minilm-l6');
    const first = backend();
    first.handler = () => new Promise(() => undefined);
    await manager.prepare('smollm2-135m');
    const p = manager.confirm('smollm2-135m');
    await new Promise((r) => setTimeout(r));
    expect(manager.state('smollm2-135m').status).toBe('downloading');
    manager.cancel('smollm2-135m');
    const s = await p;
    expect(s.status).toBe('cancelled');
    expect(first.terminated).toBe(1);
    // O que estava carregado no motor encerrado é descartado
    expect(manager.state('minilm-l6').status).toBe('unloaded');
    // Novo pedido cria um motor novo
    await load('minilm-l6');
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it('generate delega ao motor com streaming e volta a ready; busy e not-loaded', async () => {
    setup();
    await expectAsync(manager.generate('smollm2-135m', [], { temperature: 0, topP: 1, maxNewTokens: 8 })).toBeRejectedWithError('not-loaded');
    await load('smollm2-135m');
    const result: GenerateResult = { text: 'Olá mundo', promptTokens: 3, outputTokens: 2, ttftMs: 1, totalMs: 2, tokensPerSecond: 1, stop: 'eos' };
    let release!: () => void;
    backend().handler = (op, onEvent) =>
      op.op !== 'generate'
        ? Promise.resolve(true)
        : new Promise((resolve) => {
            onEvent?.({ type: 'progress', loaded: 1, total: 1, file: 'x' });
            onEvent?.({ type: 'token', text: 'Olá' });
            onEvent?.({ type: 'token', text: ' mundo' });
            release = () => resolve(result);
          });
    const tokens: string[] = [];
    const messages = [{ role: 'user' as const, content: 'oi' }];
    const options = { temperature: 0.5, topP: 0.9, maxNewTokens: 16 };
    const p = manager.generate('smollm2-135m', messages, options, (t) => tokens.push(t));
    await new Promise((r) => setTimeout(r));
    expect(manager.state('smollm2-135m').status).toBe('running');
    expect(manager.streaming()).toBe('Olá mundo');
    expect(manager.activeLlm()?.id).toBe('smollm2-135m');
    await expectAsync(manager.generate('smollm2-135m', messages, options)).toBeRejectedWithError('busy');
    manager.interrupt();
    expect(backend().requests.at(-1)).toEqual({ op: 'interrupt' });
    release();
    expect(await p).toEqual(result);
    expect(tokens).toEqual(['Olá', ' mundo']);
    expect(manager.state('smollm2-135m').status).toBe('ready');
    expect(backend().requests.find((r) => r.op === 'generate')).toEqual({ op: 'generate', modelId: 'smollm2-135m', messages, options });
  });

  it('erro na geração é propagado e o modelo continua pronto', async () => {
    setup();
    await load('smollm2-135m');
    backend().handler = () => Promise.reject(new Error('oom'));
    await expectAsync(manager.generate('smollm2-135m', [], { temperature: 0, topP: 1, maxNewTokens: 8 })).toBeRejectedWithError('oom');
    expect(manager.state('smollm2-135m').status).toBe('ready');
  });

  it('embed, countChat, tokenize e loadTokenizer delegam ao motor', async () => {
    setup();
    await expectAsync(manager.embed('minilm-l6', ['a'])).toBeRejectedWithError('not-loaded');
    await expectAsync(manager.countChat('smollm2-135m', [])).toBeRejectedWithError('not-loaded');
    await load('minilm-l6');
    await load('smollm2-135m');
    const tokenized = { ids: [1, 2], pieces: [], vocabularySize: 10 };
    const progress: number[][] = [];
    backend().handler = async (op, onEvent) => {
      if (op.op === 'embed') return op.texts.map(() => [1, 0]);
      if (op.op === 'count-chat') return 42;
      if (op.op === 'tokenize') return tokenized;
      if (op.op === 'load-tokenizer') {
        onEvent?.({ type: 'progress', loaded: 5, total: 10, file: 'tokenizer.json' });
        onEvent?.({ type: 'token', text: 'x' });
        return true;
      }
      return undefined;
    };
    expect(await manager.embed('minilm-l6', ['a', 'b'])).toEqual([[1, 0], [1, 0]]);
    expect(await manager.countChat('smollm2-135m', [{ role: 'user', content: 'oi' }])).toBe(42);
    expect(await manager.tokenize('qwen2.5-0.5b', 'olá')).toEqual(tokenized);
    await manager.loadTokenizer('qwen2.5-0.5b', (l, t) => progress.push([l, t]));
    expect(progress).toEqual([[5, 10]]);
    const q = model('qwen2.5-0.5b');
    expect(backend().requests.find((r) => r.op === 'load-tokenizer')).toEqual({ op: 'load-tokenizer', modelId: q.id, repo: q.repo, revision: q.revision });
    expect(backend().requests.find((r) => r.op === 'embed')).toEqual({ op: 'embed', modelId: 'minilm-l6', texts: ['a', 'b'] });
    await expectAsync(manager.loadTokenizer('nao-existe')).toBeRejectedWithError('unknown-model:nao-existe');
  });

  it('unload descarrega só o que está carregado e tolera erro do motor', async () => {
    setup();
    await manager.unload('smollm2-135m');
    expect(factory).not.toHaveBeenCalled();
    await load('smollm2-135m');
    backend().handler = () => Promise.reject(new Error('gone'));
    await manager.unload('smollm2-135m');
    expect(manager.state('smollm2-135m').status).toBe('unloaded');
    expect(manager.activeLlm()).toBeNull();
    expect(backend().ops()).toEqual(['load', 'unload']);
  });

  it('deleteFromCache descarrega o modelo e volta para not-loaded', async () => {
    setup();
    await load('minilm-l6');
    await manager.deleteFromCache('minilm-l6');
    expect(backend().ops()).toEqual(['load', 'unload']);
    expect(manager.state('minilm-l6').status).toBe('not-loaded');
    await manager.deleteFromCache('runtime');
    expect(manager.state('runtime')).toEqual({ status: 'not-loaded' });
  });

  it('marca como cached quando o Cache Storage já tem o modelo e o runtime', async () => {
    setup();
    (manager.refreshCache as jasmine.Spy).and.resolveTo({ models: [{ modelId: 'minilm-l6', files: 3, bytes: 10 }], runtimeBytes: 5 });
    const s = await manager.prepare('minilm-l6');
    expect(s.cached).toBeTrue();
    const m = model('minilm-l6');
    expect(s.plan?.downloadMb).toBe(Math.round(m.variants.webgpu[0].sizeMb + m.extraMb));
  });

  it('ao destruir o injetor, o motor é encerrado', async () => {
    setup();
    await load('minilm-l6');
    const b = backend();
    TestBed.resetTestingModule();
    expect(b.terminated).toBe(1);
  });
});
