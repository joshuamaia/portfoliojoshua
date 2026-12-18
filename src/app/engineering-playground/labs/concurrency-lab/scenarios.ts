import { L } from '../../../i18n/i18n';
import { l } from '../../lab.model';
import { Body, OpResult, Run, SimSpec, acquire, add, append, cas, enter, leave, offer, poll, put, read, release, simulate, sleep, take, tryAcquire, work, write } from './kernel';
import { rng } from '../architecture-lab/sim.parts';

export const SCENARIOS = ['race', 'deadlock', 'starvation', 'livelock', 'mutex', 'semaphore', 'producer', 'readers', 'pool', 'atomic', 'parallel', 'locking'] as const;
export type ScenarioId = (typeof SCENARIOS)[number];
export type Params = Record<string, number>;

export interface ParamSpec {
  id: string;
  label: L;
  min: number;
  max: number;
  value: number;
}

export interface Metric {
  label: L;
  value: string | number;
  tone?: 'ok' | 'bad';
}

export interface Strategy {
  id: string;
  name: L;
  /** Protege contra o problema do cenário */
  safe: boolean;
  pros: L;
  cons: L;
}

export interface Verdict {
  ok: boolean;
  text: L;
}

export interface Scenario {
  id: ScenarioId;
  params: ParamSpec[];
  strategies: Strategy[];
  build: (p: Params, strategy: string, seed: number) => SimSpec;
  metrics: (run: Run, p: Params, strategy: string) => Metric[];
  verdict: (run: Run, p: Params, strategy: string) => Verdict;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const num = (v: OpResult) => v as number;
export const lastVars = (run: Run) => run.frames[run.frames.length - 1]?.vars ?? {};
const T = (i: number) => `T${i + 1}`;
const param = (id: string, pt: string, en: string, min: number, max: number, value: number): ParamSpec => ({ id, label: l(pt, en), min, max, value });
const strat = (id: string, safe: boolean, name: L, pros: L, cons: L): Strategy => ({ id, safe, name, pros, cons });
const m = (pt: string, en: string, value: string | number, tone?: Metric['tone']): Metric => ({ label: l(pt, en), value, tone });
const duration = (run: Run) => m('Duração (tiques)', 'Duration (ticks)', run.ticks);
const waited = (run: Run) => m('Espera por recursos (tiques)', 'Waiting for resources (ticks)', run.stats.reduce((s, t) => s + t.waiting, 0));
const TASKS = (min: number, max: number, value: number) => param('tasks', 'Tarefas', 'Tasks', min, max, value);
const CORES = (max: number, value: number) => param('cores', 'Núcleos simulados', 'Simulated cores', 1, max, value);

// #region snippet:race
function* unsafeIncrement(times: number): Body {
  for (let i = 0; i < times; i++) {
    const value = num(yield read('total'));
    yield work(); // outra tarefa pode gravar neste intervalo
    yield write('total', value + 1);
  }
}

function* lockedIncrement(times: number): Body {
  for (let i = 0; i < times; i++) {
    yield acquire('mutex');
    const value = num(yield read('total'));
    yield work();
    yield write('total', value + 1);
    yield release('mutex');
  }
}
// #endregion

function* atomicIncrement(times: number): Body {
  for (let i = 0; i < times; i++) {
    yield work();
    yield add('total');
  }
}

// #region snippet:cas-loop
/** Compare-and-swap: só grava se o valor ainda for o que foi lido; senão, lê de novo */
function* casIncrement(v: string, times: number, think = 1): Body {
  for (let i = 0; i < times; i++) {
    for (;;) {
      const value = num(yield read(v));
      yield work(think);
      if (yield cas(v, value, value + 1)) break;
    }
  }
}
// #endregion

const counterMetrics = (run: Run, expected: number): Metric[] => {
  const got = num(lastVars(run)['total']);
  return [m('Valor esperado', 'Expected value', expected), m('Valor obtido', 'Obtained value', got, got === expected ? 'ok' : 'bad'), m('Atualizações perdidas', 'Lost updates', expected - got, got === expected ? 'ok' : 'bad')];
};

const counterVerdict = (run: Run, expected: number): Verdict => {
  const got = num(lastVars(run)['total']);
  return got === expected
    ? { ok: true, text: l('Resultado correto: nenhuma atualização foi perdida.', 'Correct result: no update was lost.') }
    : { ok: false, text: l(`${expected - got} atualizações se perderam: tarefas leram o mesmo valor e uma gravou por cima da outra.`, `${expected - got} updates were lost: tasks read the same value and one overwrote the other.`) };
};

// #region snippet:deadlock
/** Cada tarefa precisa de dois recursos. A ordem de aquisição decide se a espera circular pode existir */
function* transfer(first: string, second: string, hold: number): Body {
  yield acquire(first);
  yield work(hold);
  yield acquire(second);
  yield work(hold);
  yield add('done');
  yield release(second);
  yield release(first);
}

/** Espera limitada: se o segundo recurso não vier a tempo, solta o primeiro e tenta de novo */
function* transferWithTimeout(first: string, second: string, hold: number, random: () => number): Body {
  for (;;) {
    yield acquire(first);
    yield work(hold);
    if (yield acquire(second, 'x', 4)) break;
    yield release(first);
    yield sleep(1 + Math.floor(random() * 8));
  }
  yield work(hold);
  yield add('done');
  yield release(second);
  yield release(first);
}
// #endregion

/** Recursos R1..Rn; a tarefa i usa Ri e R(i+1). As primeiras `swap` tarefas pegam na ordem inversa */
function pair(i: number, p: Params): [string, string] {
  const a = `R${i + 1}`;
  const b = `R${((i + 1) % p['tasks']) + 1}`;
  return i < (p['swap'] ?? 0) ? [b, a] : [a, b];
}

const rings = (p: Params) => Object.fromEntries(range(p['tasks']).map((i) => [`R${i + 1}`, 1]));
const order = (a: string, b: string): [string, string] => (Number(a.slice(1)) < Number(b.slice(1)) ? [a, b] : [b, a]);

// #region snippet:livelock
/** Educada demais: ao falhar, solta tudo e tenta de novo. Com esperas iguais, todas repetem juntas */
function* politeWorker(first: string, second: string, backoff: () => number): Body {
  for (;;) {
    if (yield tryAcquire(first)) {
      yield work();
      if (yield tryAcquire(second)) {
        yield work(2);
        yield add('done');
        yield release(second);
        yield release(first);
        return;
      }
      yield release(first);
    }
    yield add('attempts');
    yield sleep(backoff());
  }
}
// #endregion

function* busy(v: string, jobs: number, ticks: number): Body {
  for (let i = 0; i < jobs; i++) {
    yield work(ticks);
    yield add(v);
  }
}

function* printer(letter: string, size: number, lock: boolean): Body {
  if (lock) yield acquire('printer');
  yield enter;
  for (let i = 0; i < size; i++) yield append('output', letter);
  yield leave;
  if (lock) yield release('printer');
}

/** Linhas impressas sem mistura de letras */
export function intactLines(output: string, size: number): number {
  let n = 0;
  for (let i = 0; i < output.length; i += size) if (new Set(output.slice(i, i + size)).size === 1 && output.length >= i + size) n++;
  return n;
}

// #region snippet:semaphore
function* query(limit: number, ticks: number, guarded: boolean): Body {
  if (guarded) yield acquire('semaphore');
  const inUse = num(yield enter);
  if (inUse > limit) yield add('errors'); // o banco recusa conexões acima do limite
  else yield work(ticks);
  yield leave;
  if (guarded) yield release('semaphore');
}
// #endregion

// #region snippet:producer-consumer
/** Sem coordenação: descarta quando a fila está cheia e lê "nada" quando está vazia */
function* unsafeProducer(id: number, items: number): Body {
  for (let i = 0; i < items; i++) {
    yield work();
    yield offer('queue', id * 100 + i);
  }
}

function* unsafeConsumer(reads: number, ticks: number): Body {
  for (let i = 0; i < reads; i++) {
    const item = yield poll('queue');
    if (item === undefined) continue;
    yield work(ticks);
    yield add('consumed');
  }
}

/** Fila bloqueante: o produtor espera espaço e o consumidor espera item */
function* producer(id: number, items: number): Body {
  for (let i = 0; i < items; i++) {
    yield work();
    yield put('queue', id * 100 + i);
  }
}

function* consumer(ticks: number): Body {
  for (;;) {
    yield take('queue');
    yield work(ticks);
    yield add('consumed');
  }
}
// #endregion

// #region snippet:readers-writers
/** O registro tem dois campos que precisam mudar juntos */
function* writer(times: number, lock: boolean): Body {
  for (let i = 1; i <= times; i++) {
    yield work(2);
    if (lock) yield acquire('record');
    const next = num(yield read('version')) + 1;
    yield write('version', next);
    yield work();
    yield write('copy', next);
    if (lock) yield release('record');
  }
}

function* reader(times: number, mode: 'x' | 's' | null): Body {
  for (let i = 0; i < times; i++) {
    if (mode) yield acquire('record', mode);
    yield enter;
    const a = yield read('version');
    yield work(3);
    const b = yield read('copy');
    yield leave;
    if (mode) yield release('record');
    yield add('reads');
    if (a !== b) yield add('torn');
  }
}
// #endregion

// #region snippet:thread-pool
const SPAWN = 3; // custo de criar uma thread, em tiques

function* dedicatedThread(ticks: number): Body {
  yield work(SPAWN);
  yield enter;
  yield work(ticks);
  yield add('completed');
  yield leave;
}

function* submitter(jobs: number, reject: boolean): Body {
  for (let i = 0; i < jobs; i++) yield reject ? offer('queue', i) : put('queue', i);
}

function* poolWorker(ticks: number): Body {
  yield work(SPAWN);
  for (;;) {
    yield take('queue');
    yield enter;
    yield work(ticks);
    yield add('completed');
    yield leave;
  }
}
// #endregion

function* coordinator(serial: number, jobs: number): Body {
  if (serial) yield work(serial);
  for (let i = 0; i < jobs; i++) yield put('queue', i);
}

function* sequential(serial: number, jobs: number, ticks: number): Body {
  if (serial) yield work(serial);
  yield* busy('completed', jobs, ticks);
}

const JOB = 5;
const serialTicks = (p: Params) => Math.round((p['jobs'] * JOB * p['serial']) / Math.max(1, 100 - p['serial']));

function* lostUpdate(row: string, times: number, think: number): Body {
  for (let i = 0; i < times; i++) {
    const value = num(yield read(row));
    yield work(think);
    yield write(row, value + 1);
  }
}

// #region snippet:pessimistic
function* pessimistic(row: string, times: number, think: number): Body {
  for (let i = 0; i < times; i++) {
    yield acquire(row); // SELECT … FOR UPDATE
    const value = num(yield read(row));
    yield work(think);
    yield write(row, value + 1);
    yield release(row); // COMMIT
  }
}
// #endregion

const ROUNDS = 2;
const rowTotal = (run: Run) => Object.entries(lastVars(run)).reduce((s, [k, v]) => (k.startsWith('row') ? s + num(v) : s), 0);
const doneCount = (run: Run) => num(lastVars(run)['done']);

export const SCENARIO: Record<ScenarioId, Scenario> = {
  race: {
    id: 'race',
    params: [TASKS(2, 8, 4), param('ops', 'Incrementos por tarefa', 'Increments per task', 1, 10, 5), CORES(4, 2)],
    strategies: [
      strat('none', false, l('Sem sincronização', 'No synchronization'), l('Sem custo de coordenação.', 'No coordination cost.'), l('O resultado depende da intercalação.', 'The result depends on the interleaving.')),
      strat('mutex', true, l('Mutex', 'Mutex'), l('Protege várias operações de uma vez.', 'Protects several operations at once.'), l('Serializa: as outras tarefas esperam.', 'Serializes: the other tasks wait.')),
      strat('atomic', true, l('Operação atômica', 'Atomic operation'), l('Correta e sem espera.', 'Correct and wait-free.'), l('Serve para uma única variável.', 'Works for a single variable.')),
    ],
    build: (p, s, seed) => ({
      tasks: range(p['tasks']).map((i) => ({ name: T(i), body: () => (s === 'mutex' ? lockedIncrement(p['ops']) : s === 'atomic' ? atomicIncrement(p['ops']) : unsafeIncrement(p['ops'])) })),
      vars: { total: 0 },
      resources: s === 'mutex' ? { mutex: 1 } : undefined,
      cores: p['cores'],
      policy: 'random',
      seed,
      horizon: 900,
    }),
    metrics: (run, p) => [...counterMetrics(run, p['tasks'] * p['ops']), m('Gravações em conflito', 'Conflicting writes', run.counts.lost, run.counts.lost ? 'bad' : 'ok'), waited(run), duration(run)],
    verdict: (run, p) => counterVerdict(run, p['tasks'] * p['ops']),
  },
  deadlock: {
    id: 'deadlock',
    params: [TASKS(2, 6, 3), param('hold', 'Tempo segurando cada recurso', 'Time holding each resource', 1, 5, 2), param('swap', 'Tarefas com ordem invertida', 'Tasks with inverted order', 0, 6, 0), CORES(4, 2)],
    strategies: [
      strat('none', false, l('Cada tarefa na sua ordem', 'Each task in its own order'), l('Código simples.', 'Simple code.'), l('Permite a espera circular.', 'Allows the circular wait.')),
      strat('ordered', true, l('Prevenção: ordem global', 'Prevention: global order'), l('Elimina a espera circular, sem custo em execução.', 'Removes the circular wait at no runtime cost.'), l('Exige conhecer os recursos antes e disciplina em todo o código.', 'Needs the resources known in advance, and discipline across the code.')),
      strat('timeout', true, l('Espera com limite (timeout)', 'Wait with a timeout'), l('Funciona sem uma ordem global.', 'Works without a global order.'), l('Desperdiça trabalho e exige intervalo aleatório para não virar livelock.', 'Wastes work and needs random backoff to avoid a livelock.')),
      strat('recover', true, l('Detecção e recuperação', 'Detection and recovery'), l('Não restringe a ordem; é o que bancos de dados fazem.', 'No restriction on the order; it is what databases do.'), l('A vítima perde o trabalho e recomeça.', 'The victim loses its work and starts over.')),
    ],
    build: (p, s, seed) => {
      const random = rng(seed);
      return {
        tasks: range(p['tasks']).map((i) => {
          const [a, b] = s === 'ordered' ? order(...pair(i, p)) : pair(i, p);
          return { name: T(i), body: () => (s === 'timeout' ? transferWithTimeout(a, b, p['hold'], random) : transfer(a, b, p['hold'])) };
        }),
        vars: { done: 0 },
        resources: rings(p),
        cores: p['cores'],
        policy: 'round-robin',
        seed,
        horizon: 500,
        recover: s === 'recover',
      };
    },
    metrics: (run, p) => [
      m('Tarefas concluídas', 'Completed tasks', `${doneCount(run)} / ${p['tasks']}`, doneCount(run) === p['tasks'] ? 'ok' : 'bad'),
      m('Ciclos de espera detectados', 'Wait cycles detected', run.deadlocks, run.outcome === 'deadlock' ? 'bad' : undefined),
      m('Vítimas reiniciadas', 'Victims restarted', run.counts.victim),
      m('Esperas canceladas', 'Waits cancelled', run.counts.timeout),
      waited(run),
      duration(run),
    ],
    verdict: (run) => {
      if (run.outcome === 'deadlock') {
        const c = run.frames[run.frames.length - 1].cycle;
        return { ok: false, text: l(`Deadlock: ${[...c, c[0]].join(' → ')}. Cada tarefa espera a próxima, e nenhuma pode avançar.`, `Deadlock: ${[...c, c[0]].join(' → ')}. Each task waits for the next one, and none can move.`) };
      }
      if (run.counts.victim) return { ok: true, text: l('O ciclo foi detectado, uma vítima soltou seus recursos e todas terminaram.', 'The cycle was detected, a victim released its resources and all of them finished.') };
      if (run.counts.timeout) return { ok: true, text: l('A espera limitada desfez o bloqueio e todas terminaram.', 'The bounded wait broke the block and all of them finished.') };
      return { ok: true, text: l('Todas terminaram: nesta ordem de aquisição não se formou um ciclo de espera.', 'All finished: no wait cycle formed with this acquisition order.') };
    },
  },
  starvation: {
    id: 'starvation',
    params: [param('high', 'Tarefas de prioridade alta', 'High-priority tasks', 1, 5, 2), param('jobs', 'Trabalhos da tarefa baixa', 'Jobs of the low task', 1, 8, 4), CORES(3, 1)],
    strategies: [
      strat('priority', false, l('Prioridade fixa', 'Fixed priority'), l('Resposta rápida para o que é urgente.', 'Fast response for what is urgent.'), l('Quem tem prioridade baixa pode nunca executar.', 'Low priority may never run.')),
      strat('aging', true, l('Envelhecimento (aging)', 'Aging'), l('Mantém prioridades e garante avanço.', 'Keeps priorities and guarantees progress.'), l('Mais um parâmetro para ajustar.', 'One more parameter to tune.')),
      strat('fair', true, l('Fila justa (round-robin)', 'Fair queue (round-robin)'), l('Todos recebem a mesma fatia.', 'Everyone gets the same share.'), l('O urgente espera como os demais.', 'Urgent work waits like everything else.')),
    ],
    build: (p, s, seed) => ({
      tasks: [...range(p['high']).map((i) => ({ name: `H${i + 1}`, priority: 4, body: () => busy('high', 999, 2) })), { name: 'L1', priority: 1, body: () => busy('low', p['jobs'], 2) }],
      vars: { high: 0, low: 0 },
      cores: p['cores'],
      policy: s === 'aging' ? 'aging' : s === 'fair' ? 'round-robin' : 'priority',
      seed,
      horizon: 300,
    }),
    metrics: (run, p) => {
      const v = lastVars(run);
      const low = num(v['low']);
      return [
        m('Trabalhos da tarefa baixa', 'Low task jobs', `${low} / ${p['jobs']}`, low === p['jobs'] ? 'ok' : 'bad'),
        m('Trabalhos das tarefas altas', 'High tasks jobs', num(v['high'])),
        m('Maior espera da tarefa baixa', 'Longest wait of the low task', run.stats[run.stats.length - 1].longestWait),
        m('Janela observada (tiques)', 'Observed window (ticks)', run.ticks),
      ];
    },
    verdict: (run, p) => {
      const low = num(lastVars(run)['low']);
      if (low === p['jobs']) return { ok: true, text: l('A tarefa de prioridade baixa concluiu todos os trabalhos.', 'The low-priority task completed all its jobs.') };
      return { ok: false, text: l(`Starvation: em ${run.ticks} tiques, a tarefa baixa concluiu ${low} de ${p['jobs']} trabalhos, porque sempre há alguém mais importante pronto.`, `Starvation: in ${run.ticks} ticks, the low task completed ${low} of ${p['jobs']} jobs, because someone more important is always ready.`) };
    },
  },
  livelock: {
    id: 'livelock',
    params: [TASKS(2, 4, 2)],
    strategies: [
      strat('same', false, l('Espera igual para todas', 'Same wait for everyone'), l('Nunca fica bloqueada segurando recursos.', 'Never blocks while holding resources.'), l('As tarefas repetem juntas e não avançam.', 'Tasks repeat in step and make no progress.')),
      strat('jitter', true, l('Espera aleatória (jitter)', 'Random wait (jitter)'), l('Quebra a simetria com uma linha de código.', 'Breaks the symmetry with one line of code.'), l('O tempo até concluir varia.', 'The time to finish varies.')),
      strat('ordered', true, l('Ordem global', 'Global order'), l('Uma tarefa sempre vence a disputa.', 'One task always wins the dispute.'), l('Exige uma ordem conhecida por todos.', 'Needs an order known to everyone.')),
    ],
    build: (p, s, seed) => {
      const random = rng(seed);
      return {
        tasks: range(p['tasks']).map((i) => {
          const [a, b] = s === 'ordered' ? order(...pair(i, p)) : pair(i, p);
          return { name: T(i), body: () => politeWorker(a, b, s === 'jitter' ? () => 1 + Math.floor(random() * 8) : () => 2) };
        }),
        vars: { done: 0, attempts: 0 },
        resources: rings(p),
        cores: p['tasks'],
        policy: 'round-robin',
        seed,
        horizon: 120,
      };
    },
    metrics: (run, p) => [
      m('Tarefas concluídas', 'Completed tasks', `${doneCount(run)} / ${p['tasks']}`, doneCount(run) === p['tasks'] ? 'ok' : 'bad'),
      m('Tentativas sem sucesso', 'Failed attempts', num(lastVars(run)['attempts'])),
      m('Tiques executando', 'Ticks running', run.stats.reduce((s, t) => s + t.run, 0)),
      duration(run),
    ],
    verdict: (run, p) =>
      doneCount(run) === p['tasks']
        ? { ok: true, text: l('A simetria foi quebrada, e todas concluíram.', 'The symmetry was broken, and all of them completed.') }
        : { ok: false, text: l(`Livelock: ${num(lastVars(run)['attempts'])} tentativas e nenhum avanço. As tarefas estão ativas, mas repetem a mesma dança.`, `Livelock: ${num(lastVars(run)['attempts'])} attempts and no progress. The tasks are active, but keep repeating the same dance.`) },
  },
  mutex: {
    id: 'mutex',
    params: [TASKS(2, 5, 3), param('size', 'Letras por linha', 'Letters per line', 3, 8, 5), CORES(3, 1)],
    strategies: [
      strat('none', false, l('Sem mutex', 'No mutex'), l('Ninguém espera.', 'Nobody waits.'), l('As saídas se misturam.', 'Outputs get mixed.')),
      strat('mutex', true, l('Mutex', 'Mutex'), l('Uma tarefa por vez na região crítica.', 'One task at a time in the critical section.'), l('Uma região crítica longa vira gargalo.', 'A long critical section becomes a bottleneck.')),
    ],
    build: (p, s, seed) => ({
      tasks: range(p['tasks']).map((i) => ({ name: T(i), body: () => printer('ABCDE'[i], p['size'], s === 'mutex') })),
      vars: { output: '' },
      resources: s === 'mutex' ? { printer: 1 } : undefined,
      cores: p['cores'],
      policy: 'random',
      seed,
      horizon: 300,
    }),
    metrics: (run, p) => {
      const n = intactLines(String(lastVars(run)['output']), p['size']);
      return [m('Linhas intactas', 'Intact lines', `${n} / ${p['tasks']}`, n === p['tasks'] ? 'ok' : 'bad'), m('Máximo na região crítica', 'Maximum in the critical section', run.maxInside, run.maxInside > 1 ? 'bad' : 'ok'), waited(run), duration(run)];
    },
    verdict: (run) =>
      run.maxInside <= 1
        ? { ok: true, text: l('Exclusão mútua garantida: cada linha saiu inteira.', 'Mutual exclusion guaranteed: each line came out whole.') }
        : { ok: false, text: l(`Até ${run.maxInside} tarefas escreveram ao mesmo tempo na mesma saída.`, `Up to ${run.maxInside} tasks wrote to the same output at the same time.`) },
  },
  semaphore: {
    id: 'semaphore',
    params: [TASKS(3, 12, 8), param('limit', 'Conexões aceitas pelo banco', 'Connections the database accepts', 1, 6, 3), param('permits', 'Permissões do semáforo', 'Semaphore permits', 1, 8, 3), param('ticks', 'Duração da consulta', 'Query duration', 2, 8, 4)],
    strategies: [
      strat('none', false, l('Sem limite', 'No limit'), l('Tudo começa na hora.', 'Everything starts at once.'), l('O excesso sobrecarrega o recurso.', 'The excess overloads the resource.')),
      strat('semaphore', true, l('Semáforo', 'Semaphore'), l('Limita o uso simultâneo sem serializar tudo.', 'Limits concurrent use without serializing everything.'), l('O número de permissões precisa refletir a capacidade real.', 'The number of permits must match the actual capacity.')),
    ],
    build: (p, s, seed) => ({
      tasks: range(p['tasks']).map((i) => ({ name: T(i), body: () => query(p['limit'], p['ticks'], s === 'semaphore') })),
      vars: { errors: 0 },
      resources: s === 'semaphore' ? { semaphore: p['permits'] } : undefined,
      cores: p['tasks'],
      policy: 'round-robin',
      seed,
      horizon: 300,
    }),
    metrics: (run, p) => {
      const e = num(lastVars(run)['errors']);
      return [m('Consultas recusadas', 'Refused queries', e, e ? 'bad' : 'ok'), m('Máximo de uso simultâneo', 'Maximum concurrent use', `${run.maxInside} / ${p['limit']}`, run.maxInside > p['limit'] ? 'bad' : 'ok'), waited(run), duration(run)];
    },
    verdict: (run, p) => {
      const e = num(lastVars(run)['errors']);
      return e
        ? { ok: false, text: l(`${e} consultas recusadas: havia até ${run.maxInside} usos simultâneos para um limite de ${p['limit']}.`, `${e} queries refused: there were up to ${run.maxInside} concurrent uses for a limit of ${p['limit']}.`) }
        : { ok: true, text: l('O uso simultâneo nunca passou do limite do recurso.', "Concurrent use never went above the resource's limit.") };
    },
  },
  producer: {
    id: 'producer',
    params: [param('producers', 'Produtores', 'Producers', 1, 4, 2), param('consumers', 'Consumidores', 'Consumers', 1, 4, 1), param('items', 'Itens por produtor', 'Items per producer', 2, 10, 6), param('capacity', 'Capacidade da fila', 'Queue capacity', 1, 8, 3), param('ticks', 'Tempo para consumir', 'Time to consume', 1, 6, 3)],
    strategies: [
      strat('none', false, l('Sem coordenação', 'No coordination'), l('Ninguém espera.', 'Nobody waits.'), l('Perde itens com a fila cheia e lê vazio sem necessidade.', 'Loses items when the queue is full and reads empty for nothing.')),
      strat('blocking', true, l('Fila bloqueante', 'Blocking queue'), l('Nada se perde, e a fila absorve diferenças de ritmo.', 'Nothing is lost, and the queue absorbs differences in pace.'), l('O produtor para quando a fila enche (contrapressão).', 'The producer stops when the queue is full (back-pressure).')),
    ],
    build: (p, s, seed) => {
      const safe = s === 'blocking';
      return {
        tasks: [
          ...range(p['producers']).map((i) => ({ name: `P${i + 1}`, body: () => (safe ? producer(i + 1, p['items']) : unsafeProducer(i + 1, p['items'])) })),
          ...range(p['consumers']).map((i) => ({ name: `C${i + 1}`, daemon: safe, body: () => (safe ? consumer(p['ticks']) : unsafeConsumer(Math.ceil((p['producers'] * p['items']) / p['consumers']) + 4, p['ticks'])) })),
        ],
        vars: { consumed: 0 },
        queues: { queue: p['capacity'] },
        cores: p['producers'] + p['consumers'],
        policy: 'round-robin',
        seed,
        horizon: 500,
      };
    },
    metrics: (run, p) => {
      const total = p['producers'] * p['items'];
      const got = num(lastVars(run)['consumed']);
      return [
        m('Itens produzidos', 'Items produced', total),
        m('Itens consumidos', 'Items consumed', got, got === total ? 'ok' : 'bad'),
        m('Itens perdidos', 'Items lost', total - got, got === total ? 'ok' : 'bad'),
        m('Leituras com fila vazia', 'Reads from an empty queue', run.counts.empty),
        m('Pico da fila', 'Queue peak', `${Math.max(...run.frames.map((f) => f.queues[0].items.length))} / ${p['capacity']}`),
        duration(run),
      ];
    },
    verdict: (run, p) => {
      const lost = p['producers'] * p['items'] - num(lastVars(run)['consumed']);
      return lost
        ? { ok: false, text: l(`${lost} itens não foram consumidos: descartados com a fila cheia ou deixados para trás.`, `${lost} items were not consumed: dropped when the queue was full or left behind.`) }
        : { ok: true, text: l('Todos os itens produzidos foram consumidos.', 'Every item produced was consumed.') };
    },
  },
  readers: {
    id: 'readers',
    params: [param('readers', 'Leitores', 'Readers', 2, 6, 4), param('writers', 'Escritores', 'Writers', 1, 3, 1), param('times', 'Operações por tarefa', 'Operations per task', 1, 6, 4), CORES(6, 4)],
    strategies: [
      strat('none', false, l('Sem bloqueio', 'No lock'), l('Máximo paralelismo.', 'Maximum parallelism.'), l('Leituras no meio de uma escrita.', 'Reads in the middle of a write.')),
      strat('mutex', true, l('Mutex único', 'Single mutex'), l('Correto e simples.', 'Correct and simple.'), l('Leitores esperam uns pelos outros sem motivo.', 'Readers wait for each other for no reason.')),
      strat('rw', true, l('Bloqueio de leitura e escrita', 'Read-write lock'), l('Leitores trabalham juntos.', 'Readers work together.'), l('Custo maior por operação; compensa com muita leitura.', 'Higher cost per operation; pays off when reads dominate.')),
    ],
    build: (p, s, seed) => ({
      tasks: [
        ...range(p['readers']).map((i) => ({ name: `R${i + 1}`, body: () => reader(p['times'], s === 'rw' ? 's' : s === 'mutex' ? 'x' : null) })),
        ...range(p['writers']).map((i) => ({ name: `W${i + 1}`, body: () => writer(p['times'], s !== 'none') })),
      ],
      vars: { version: 0, copy: 0, reads: 0, torn: 0 },
      resources: s === 'none' ? undefined : { record: 1 },
      cores: p['cores'],
      policy: 'random',
      seed,
      horizon: 900,
    }),
    metrics: (run) => {
      const v = lastVars(run);
      return [m('Leituras', 'Reads', num(v['reads'])), m('Leituras inconsistentes', 'Inconsistent reads', num(v['torn']), num(v['torn']) ? 'bad' : 'ok'), m('Máximo de leitores juntos', 'Maximum readers together', run.maxInside), waited(run), duration(run)];
    },
    verdict: (run) => {
      const torn = num(lastVars(run)['torn']);
      return torn
        ? { ok: false, text: l(`${torn} leituras viram um campo novo e outro antigo do mesmo registro.`, `${torn} reads saw one new field and one old field of the same record.`) }
        : { ok: true, text: l(`Nenhuma leitura inconsistente, com até ${run.maxInside} leitores ao mesmo tempo.`, `No inconsistent reads, with up to ${run.maxInside} readers at the same time.`) };
    },
  },
  pool: {
    id: 'pool',
    params: [param('jobs', 'Trabalhos', 'Jobs', 4, 12, 10), param('workers', 'Threads do pool', 'Pool threads', 1, 6, 2), param('capacity', 'Capacidade da fila', 'Queue capacity', 1, 12, 5), CORES(6, 2)],
    strategies: [
      strat('perTask', false, l('Uma thread por trabalho', 'One thread per job'), l('Nenhum trabalho espera na fila.', 'No job waits in a queue.'), l('Cada thread tem custo de criação e memória; o número não tem limite.', 'Each thread costs creation time and memory; the number is unbounded.')),
      strat('pool', true, l('Pool com fila (quem envia espera)', 'Pool with a queue (submitter waits)'), l('Reaproveita threads e aplica contrapressão.', 'Reuses threads and applies back-pressure.'), l('Trabalhos longos seguram a fila.', 'Long jobs hold up the queue.')),
      strat('reject', false, l('Pool que recusa o excesso', 'Pool that rejects the excess'), l('Protege o sistema com uma resposta imediata.', 'Protects the system with an immediate answer.'), l('Quem chama precisa tratar a recusa.', 'The caller must handle the rejection.')),
    ],
    build: (p, s, seed) => ({
      tasks:
        s === 'perTask'
          ? range(p['jobs']).map((i) => ({ name: T(i), body: () => dedicatedThread(JOB) }))
          : [{ name: 'S1', body: () => submitter(p['jobs'], s === 'reject') }, ...range(p['workers']).map((i) => ({ name: T(i), daemon: true, body: () => poolWorker(JOB) }))],
      vars: { completed: 0 },
      queues: s === 'perTask' ? undefined : { queue: p['capacity'] },
      cores: p['cores'],
      policy: 'round-robin',
      seed,
      horizon: 600,
    }),
    metrics: (run, p, s) => {
      const done = num(lastVars(run)['completed']);
      const threads = s === 'perTask' ? p['jobs'] : p['workers'];
      return [
        m('Trabalhos concluídos', 'Completed jobs', `${done} / ${p['jobs']}`, done === p['jobs'] ? 'ok' : 'bad'),
        m('Threads criadas', 'Threads created', threads, s === 'perTask' && threads > p['cores'] ? 'bad' : 'ok'),
        m('Tiques criando threads', 'Ticks creating threads', threads * SPAWN),
        m('Trabalhos recusados', 'Rejected jobs', run.counts.dropped, run.counts.dropped ? 'bad' : 'ok'),
        duration(run),
      ];
    },
    verdict: (run, p, s) => {
      if (run.counts.dropped) return { ok: false, text: l(`A fila encheu e ${run.counts.dropped} trabalhos foram recusados. O chamador precisa tentar de novo ou avisar o usuário.`, `The queue filled up and ${run.counts.dropped} jobs were rejected. The caller must retry or tell the user.`) };
      if (s === 'perTask' && p['jobs'] > p['cores']) return { ok: false, text: l(`${p['jobs']} threads para ${p['cores']} núcleos: ${p['jobs'] * SPAWN} tiques gastos só na criação.`, `${p['jobs']} threads for ${p['cores']} cores: ${p['jobs'] * SPAWN} ticks spent just on creation.`) };
      return { ok: true, text: l('Todos os trabalhos foram concluídos com um número controlado de threads.', 'All jobs were completed with a controlled number of threads.') };
    },
  },
  atomic: {
    id: 'atomic',
    params: [TASKS(2, 8, 4), param('ops', 'Incrementos por tarefa', 'Increments per task', 1, 10, 5), param('think', 'Trabalho entre ler e gravar', 'Work between read and write', 1, 5, 1), CORES(4, 4)],
    strategies: [
      strat('plain', false, l('Ler, somar e gravar', 'Read, add and write'), l('Parece uma operação só no código.', 'Looks like a single operation in code.'), l('São três passos: outra tarefa entra no meio.', 'It is three steps: another task gets in between.')),
      strat('cas', true, l('Compare-and-swap (CAS)', 'Compare-and-swap (CAS)'), l('Sem bloqueio: quem perde tenta de novo.', 'Lock-free: whoever loses tries again.'), l('Muita disputa gera muitas tentativas.', 'High contention causes many retries.')),
      strat('add', true, l('Soma atômica', 'Atomic add'), l('O processador faz tudo em um passo.', 'The processor does everything in one step.'), l('Só para operações simples.', 'Only for simple operations.')),
    ],
    build: (p, s, seed) => ({
      tasks: range(p['tasks']).map((i) => ({ name: T(i), body: () => (s === 'cas' ? casIncrement('total', p['ops'], p['think']) : s === 'add' ? atomicIncrement(p['ops']) : lostUpdate('total', p['ops'], p['think'])) })),
      vars: { total: 0 },
      cores: p['cores'],
      policy: 'random',
      seed,
      horizon: 2500,
    }),
    metrics: (run, p) => [...counterMetrics(run, p['tasks'] * p['ops']), m('Novas tentativas do CAS', 'CAS retries', run.counts.retry), duration(run)],
    verdict: (run, p) => counterVerdict(run, p['tasks'] * p['ops']),
  },
  parallel: {
    id: 'parallel',
    params: [param('jobs', 'Trabalhos', 'Jobs', 2, 16, 8), CORES(8, 4), param('serial', 'Parte sequencial (%)', 'Sequential part (%)', 0, 50, 10)],
    strategies: [
      strat('sequential', false, l('Sequencial', 'Sequential'), l('Sem custo de coordenação.', 'No coordination cost.'), l('Usa um núcleo e deixa os outros parados.', 'Uses one core and leaves the others idle.')),
      strat('parallel', true, l('Paralelo', 'Parallel'), l('Divide o trabalho entre os núcleos.', 'Splits the work between cores.'), l('A parte sequencial limita o ganho (lei de Amdahl).', "The sequential part limits the gain (Amdahl's law).")),
    ],
    build: (p, s, seed) => ({
      tasks: s === 'sequential' ? [{ name: 'T1', body: () => sequential(serialTicks(p), p['jobs'], JOB) }] : [{ name: 'S1', body: () => coordinator(serialTicks(p), p['jobs']) }, ...range(p['cores']).map((i) => ({ name: T(i), daemon: true, body: () => consumerOf(JOB) }))],
      vars: { completed: 0 },
      queues: s === 'sequential' ? undefined : { queue: 16 },
      cores: s === 'sequential' ? 1 : p['cores'],
      policy: 'round-robin',
      seed,
      horizon: 600,
    }),
    metrics: (run, p) => {
      const total = serialTicks(p) + p['jobs'] * JOB;
      const limit = 1 / (p['serial'] / 100 + (1 - p['serial'] / 100) / p['cores']);
      // O custo de coordenação (filas, contadores) aparece na diferença entre ganho e limite
      const base = total + p['jobs'] + 1;
      return [duration(run), m('Ganho sobre o sequencial', 'Gain over sequential', `${(base / run.ticks).toFixed(2)}×`), m('Limite teórico (Amdahl)', 'Theoretical limit (Amdahl)', `${limit.toFixed(2)}×`), m('Tarefas ativas', 'Active tasks', run.names.length)];
    },
    verdict: (run, p, s) =>
      s === 'sequential'
        ? { ok: p['cores'] === 1, text: l('Um trabalho por vez: os outros núcleos ficaram parados.', 'One job at a time: the other cores stayed idle.') }
        : { ok: true, text: l('Os trabalhos foram divididos entre os núcleos. O ganho fica abaixo do limite teórico por causa da coordenação.', 'The jobs were split between cores. The gain stays below the theoretical limit because of coordination.') },
  },
  locking: {
    id: 'locking',
    params: [TASKS(2, 8, 4), param('rows', 'Registros disputados', 'Contended records', 1, 4, 1), param('think', 'Trabalho entre ler e gravar', 'Work between read and write', 1, 6, 3), CORES(6, 4)],
    strategies: [
      strat('none', false, l('Sem controle', 'No control'), l('Ninguém espera nem repete.', 'Nobody waits or retries.'), l('Atualizações perdidas em silêncio.', 'Updates silently lost.')),
      strat('optimistic', true, l('Otimista (versão)', 'Optimistic (version)'), l('Sem espera; ótimo quando conflitos são raros.', 'No waiting; great when conflicts are rare.'), l('Com disputa, refaz muito trabalho.', 'Under contention, redoes a lot of work.')),
      strat('pessimistic', true, l('Pessimista (bloqueio)', 'Pessimistic (lock)'), l('Ninguém refaz trabalho.', 'Nobody redoes work.'), l('Espera mesmo quando não haveria conflito; risco de deadlock.', 'Waits even when there would be no conflict; deadlock risk.')),
    ],
    build: (p, s, seed) => {
      const rows = range(p['rows']).map((i) => `row${i + 1}`);
      return {
        tasks: range(p['tasks']).map((i) => {
          const row = rows[i % rows.length];
          return { name: T(i), body: () => (s === 'optimistic' ? casIncrement(row, ROUNDS, p['think']) : s === 'pessimistic' ? pessimistic(row, ROUNDS, p['think']) : lostUpdate(row, ROUNDS, p['think'])) };
        }),
        vars: Object.fromEntries(rows.map((r) => [r, 0])),
        resources: s === 'pessimistic' ? Object.fromEntries(rows.map((r) => [r, 1])) : undefined,
        cores: p['cores'],
        policy: 'random',
        seed,
        horizon: 2500,
      };
    },
    metrics: (run, p) => {
      const lost = p['tasks'] * ROUNDS - rowTotal(run);
      return [m('Atualizações esperadas', 'Expected updates', p['tasks'] * ROUNDS), m('Atualizações perdidas', 'Lost updates', lost, lost ? 'bad' : 'ok'), m('Conflitos (trabalho refeito)', 'Conflicts (work redone)', run.counts.retry), waited(run), duration(run)];
    },
    verdict: (run, p, s) => {
      const lost = p['tasks'] * ROUNDS - rowTotal(run);
      if (lost) return { ok: false, text: l(`${lost} atualizações foram sobrescritas sem aviso.`, `${lost} updates were overwritten without warning.`) };
      if (s === 'optimistic') return { ok: true, text: l(`Nada se perdeu; ${run.counts.retry} tentativas foram refeitas por conflito de versão.`, `Nothing was lost; ${run.counts.retry} attempts were redone because of version conflicts.`) };
      return { ok: true, text: l('Nada se perdeu.', 'Nothing was lost.') };
    },
  },
};

function* consumerOf(ticks: number): Body {
  for (;;) {
    yield take('queue');
    yield work(ticks);
    yield add('completed');
  }
}

/** Limita cada parâmetro à faixa declarada (entradas inválidas voltam ao padrão) */
export function sanitize(s: Scenario, input: Params): Params {
  return Object.fromEntries(
    s.params.map((p) => {
      const v = input[p.id];
      return [p.id, Number.isFinite(v) ? Math.min(p.max, Math.max(p.min, Math.round(v))) : p.value];
    }),
  );
}

export function runScenario(id: ScenarioId, input: Params, strategy: string, seed: number): Run {
  const s = SCENARIO[id];
  const chosen = s.strategies.some((x) => x.id === strategy) ? strategy : s.strategies[0].id;
  return simulate(s.build(sanitize(s, input), chosen, seed));
}
