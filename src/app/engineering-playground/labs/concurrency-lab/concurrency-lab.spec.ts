import { clearStoredPreferences, useLang } from '../../../testing/test-icons';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConcurrencyLabComponent } from './concurrency-lab.component';
import { CONCURRENCY_TEXT, INFO } from './concurrency.content';
import { SNIPPETS } from './concurrency-lab.snippets';
import { JAVA } from './concurrency.java';
import { Body, acquire, findCycle, put, read, release, simulate, take, work, write } from './kernel';
import { MAX_WORKERS, ParallelRequest, chunks, countInWorkers, countPrimes } from './parallel.core';
import { SCENARIO, SCENARIOS, intactLines, lastVars, runScenario, sanitize } from './scenarios';

const verdict = (id: (typeof SCENARIOS)[number], strategy: string, params = {}, seed = 7) => {
  const p = sanitize(SCENARIO[id], params);
  return SCENARIO[id].verdict(runScenario(id, p, strategy, seed), p, strategy);
};

describe('Concurrency Lab: escalonador', () => {
  beforeEach(() => clearStoredPreferences());

  it('a mesma semente repete a execução; outra semente muda a intercalação', () => {
    expect(runScenario('race', {}, 'none', 3)).toEqual(runScenario('race', {}, 'none', 3));
    expect(runScenario('race', {}, 'none', 3).frames).not.toEqual(runScenario('race', {}, 'none', 4).frames);
  });

  it('nunca executa mais tarefas por tique do que núcleos', () => {
    const run = runScenario('race', { tasks: 8, cores: 2 }, 'none', 1);
    for (const f of run.frames) expect(f.tasks.filter((t) => t.state === 'running').length).toBeLessThanOrEqual(2);
  });

  it('findCycle acha ciclos e ignora cadeias', () => {
    expect(findCycle(new Map([[0, [1]], [1, [2]]]))).toEqual([]);
    expect(findCycle(new Map([[0, [1]], [1, [2]], [2, [1]]])).sort()).toEqual([1, 2]);
    expect(findCycle(new Map())).toEqual([]);
  });

  it('o mutex entrega em ordem de chegada e só há um dono por vez', () => {
    function* body(): Body {
      yield acquire('m');
      yield work(2);
      yield release('m');
    }
    const run = simulate({ tasks: ['A', 'B', 'C'].map((name) => ({ name, body })), resources: { m: 1 }, cores: 3, policy: 'round-robin', seed: 1, horizon: 50 });
    expect(run.frames.flatMap((f) => f.events).filter((e) => e.kind === 'acquire').map((e) => e.task)).toEqual(['A', 'B', 'C']);
    for (const f of run.frames) expect(f.resources[0].holders.length).toBeLessThanOrEqual(1);
    expect(run.outcome).toBe('finished');
  });

  it('leitores compartilham e o escritor espera; a fila bloqueante preserva a ordem', () => {
    const got: unknown[] = [];
    function* reader(): Body {
      yield acquire('r', 's');
      yield work(3);
      yield release('r');
    }
    function* writer(): Body {
      yield acquire('r');
      yield release('r');
    }
    const run = simulate({ tasks: [{ name: 'R1', body: reader }, { name: 'R2', body: reader }, { name: 'W', body: writer }], resources: { r: 1 }, cores: 3, policy: 'round-robin', seed: 1, horizon: 50 });
    expect(run.frames[0].resources[0]).toEqual({ id: 'r', permits: 1, holders: ['R1', 'R2'], waiting: ['W'], shared: true });
    function* producer(): Body {
      for (let i = 0; i < 5; i++) yield put('q', i);
    }
    function* consumer(): Body {
      for (let i = 0; i < 5; i++) got.push(yield take('q'));
    }
    const q = simulate({ tasks: [{ name: 'P', body: producer }, { name: 'C', body: consumer }], queues: { q: 1 }, cores: 2, policy: 'round-robin', seed: 1, horizon: 50 });
    expect(q.outcome).toBe('finished');
    expect(got).toEqual([0, 1, 2, 3, 4]);
  });

  it('sinaliza a gravação feita com valor antigo', () => {
    function* body(): Body {
      const v = (yield read('x')) as number;
      yield write('x', v + 1);
    }
    const run = simulate({ tasks: [{ name: 'A', body }, { name: 'B', body }], vars: { x: 0 }, cores: 2, policy: 'round-robin', seed: 1, horizon: 20 });
    expect(lastVars(run)['x']).toBe(1);
    expect(run.counts.lost).toBe(1);
  });
});

describe('Concurrency Lab: cenários', () => {
  beforeEach(() => clearStoredPreferences());

  it('são 12, com textos, código Java e trecho TypeScript existentes', () => {
    expect(SCENARIOS.length).toBe(12);
    for (const id of SCENARIOS) {
      expect(JAVA[id].length).withContext(id).toBeGreaterThan(60);
      expect(SNIPPETS[INFO[id].snippet]).withContext(id).toBeDefined();
      expect(SCENARIO[id].strategies.length).withContext(id).toBeGreaterThanOrEqual(2);
      for (const key of ['name', 'concept', 'problem', 'cause', 'consequences', 'uses'] as const) {
        const text = INFO[id][key];
        expect(typeof text === 'object' && text.pt && text.en).withContext(`${id}.${key}`).toBeTruthy();
      }
    }
  });

  it('com os valores padrão, a versão sem proteção mostra o problema e as demais o resolvem', () => {
    for (const id of SCENARIOS) {
      expect(verdict(id, SCENARIO[id].strategies[0].id).ok).withContext(id).toBeFalse();
      for (const s of SCENARIO[id].strategies.filter((x) => x.safe)) expect(verdict(id, s.id).ok).withContext(`${id}/${s.id}`).toBeTrue();
    }
  });

  it('estratégias seguras continuam corretas nos extremos dos parâmetros', () => {
    for (const id of SCENARIOS) {
      const s = SCENARIO[id];
      for (const edge of ['min', 'max'] as const) {
        const p = Object.fromEntries(s.params.map((x) => [x.id, x[edge]]));
        // Permissões acima do limite do banco são um erro de configuração que o cenário permite explorar
        if (id === 'semaphore') p['permits'] = p['limit'];
        for (const x of s.strategies.filter((y) => y.safe)) for (const seed of [1, 2, 3]) expect(verdict(id, x.id, p, seed).ok).withContext(`${id}/${x.id}/${edge}`).toBeTrue();
      }
    }
  });

  it('deadlock: detecta o ciclo; a ordem de aquisição e a recuperação o desfazem', () => {
    const stuck = runScenario('deadlock', { tasks: 3 }, 'none', 1);
    expect(stuck.outcome).toBe('deadlock');
    expect([...stuck.frames[stuck.frames.length - 1].cycle].sort()).toEqual(['T1', 'T2', 'T3']);
    // Inverter uma única tarefa quebra o ciclo
    expect(runScenario('deadlock', { tasks: 3, swap: 1 }, 'none', 1).outcome).toBe('finished');
    const recovered = runScenario('deadlock', { tasks: 3 }, 'recover', 1);
    expect(recovered.counts.victim).toBeGreaterThan(0);
    expect(lastVars(recovered)['done']).toBe(3);
  });

  it('semáforo, leitores e linhas intactas', () => {
    expect(runScenario('semaphore', { permits: 2, limit: 3 }, 'semaphore', 1).maxInside).toBe(2);
    expect(runScenario('readers', {}, 'rw', 1).maxInside).toBeGreaterThan(1);
    expect(runScenario('readers', {}, 'mutex', 1).maxInside).toBe(1);
    expect(intactLines('AAABBB', 3)).toBe(2);
    expect(intactLines('ABABAB', 3)).toBe(0);
  });

  it('parâmetros inválidos voltam ao padrão ou à faixa permitida', () => {
    expect(sanitize(SCENARIO.race, { tasks: 999, ops: NaN, cores: -3 })).toEqual({ tasks: 8, ops: 5, cores: 1 });
    expect(runScenario('race', {}, 'inexistente', 1).outcome).toBe('finished');
  });
});

describe('Concurrency Lab: workers', () => {
  beforeEach(() => clearStoredPreferences());

  it('divide o trabalho sem lacunas nem sobreposição', () => {
    expect(chunks(10, 3)).toEqual([[0, 4], [4, 8], [8, 10]]);
    expect(chunks(1000, 7).reduce((s, [a, b]) => s + countPrimes(a, b), 0)).toBe(168);
  });

  /** Worker falso: responde de forma assíncrona e registra o encerramento */
  class FakeWorker {
    static alive = 0;
    onmessage: ((e: { data: unknown }) => void) | null = null;
    constructor(private readonly silent = false) {
      FakeWorker.alive++;
    }
    postMessage(m: ParallelRequest): void {
      if (this.silent || m.type !== 'primes') return;
      queueMicrotask(() => this.onmessage?.({ data: { type: 'primes', count: countPrimes(m.from, m.to), ms: 1 } }));
    }
    terminate(): void {
      FakeWorker.alive--;
    }
  }
  const fake = (silent = false) => () => new FakeWorker(silent) as unknown as Worker;

  it('soma os resultados, limita o número de workers e encerra todos', async () => {
    const r = await countInWorkers(1000, 99, new AbortController().signal, fake());
    expect(r.count).toBe(168);
    expect(r.workers).toBe(MAX_WORKERS);
    expect(r.messages).toBe(chunks(1000, MAX_WORKERS * 8).length * 2);
    expect(FakeWorker.alive).toBe(0);
  });

  it('cancelar encerra os workers e rejeita a espera', async () => {
    const control = new AbortController();
    const pending = countInWorkers(1000, 2, control.signal, fake(true));
    expect(FakeWorker.alive).toBe(2);
    control.abort();
    await expectAsync(pending).toBeRejected();
    expect(FakeWorker.alive).toBe(0);
  });

  it('o worker real conta os mesmos primos', async () => {
    const r = await countInWorkers(10_000, 2, new AbortController().signal);
    expect(r.count).toBe(1229);
  });
});

describe('ConcurrencyLabComponent', () => {
  let fixture: ComponentFixture<ConcurrencyLabComponent>;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    clearStoredPreferences();
    localStorage.removeItem('engPlayground:v1:concurrency:settings');
    await TestBed.configureTestingModule({ imports: [ConcurrencyLabComponent], providers: [provideRouter([])] }).compileComponents();
    fixture = TestBed.createComponent(ConcurrencyLabComponent);
    fixture.detectChanges();
  });

  it('passo a passo, resultado, proteção, comparação e idioma', () => {
    const c = fixture.componentInstance;
    c.player.stepOnce();
    fixture.detectChanges();
    expect(c.frame()!.tick).toBe(1);
    expect(el().textContent).toContain(CONCURRENCY_TEXT['pt-BR'].finishFirst);
    c.player.finish();
    fixture.detectChanges();
    expect(c.verdict().ok).toBeFalse();
    expect(el().querySelector('.lab-error')).not.toBeNull();
    c.toggleCompare(true);
    expect(c.protected()).toBeTrue();
    c.player.finish();
    fixture.detectChanges();
    expect(c.verdict().ok).toBeTrue();
    expect(el().querySelectorAll('app-task-timeline').length).toBe(2);
    useLang('en');
    fixture.detectChanges();
    expect(el().textContent).toContain('Correct result');
  });

  it('todos os cenários abrem e executam até o fim; a configuração é salva e restaurada', () => {
    const c = fixture.componentInstance;
    for (const id of SCENARIOS) {
      c.select(id);
      c.player.finish();
      fixture.detectChanges();
      expect(el().querySelectorAll('.tl-scroll').length).withContext(id).toBe(1);
    }
    c.select('deadlock');
    c.setParam('tasks', '4');
    expect(localStorage.getItem('engPlayground:v1:concurrency:settings')).toContain('"tasks":4');
    c.restore();
    expect(c.params()['tasks']).toBe(3);
    expect(localStorage.getItem('engPlayground:v1:concurrency:settings')).toBeNull();
  });
});
