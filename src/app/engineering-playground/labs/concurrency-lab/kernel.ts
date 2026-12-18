import { rng } from '../architecture-lab/sim.parts';

/**
 * Escalonador simulado: cada tarefa é uma função geradora que cede o controle a cada operação.
 * Em cada tique, até `cores` tarefas executam uma operação; a intercalação é, portanto, real
 * dentro do modelo, e a mesma semente reproduz a mesma execução.
 */
export type Value = number | string;

export type Op =
  | { k: 'work'; ticks: number }
  | { k: 'sleep'; ticks: number }
  | { k: 'read'; v: string }
  | { k: 'write'; v: string; value: Value }
  | { k: 'add'; v: string; n: number }
  | { k: 'append'; v: string; text: string }
  | { k: 'cas'; v: string; expect: Value; value: Value }
  | { k: 'acquire'; r: string; mode: 'x' | 's'; timeout?: number }
  | { k: 'try'; r: string }
  | { k: 'release'; r: string }
  | { k: 'put'; q: string; item: Value }
  | { k: 'take'; q: string }
  | { k: 'offer'; q: string; item: Value }
  | { k: 'poll'; q: string }
  | { k: 'enter' }
  | { k: 'leave' };

export type OpResult = Value | boolean | undefined;
export type Body = Generator<Op, void, OpResult>;

export const work = (ticks = 1): Op => ({ k: 'work', ticks });
export const sleep = (ticks: number): Op => ({ k: 'sleep', ticks });
export const read = (v: string): Op => ({ k: 'read', v });
export const write = (v: string, value: Value): Op => ({ k: 'write', v, value });
export const add = (v: string, n = 1): Op => ({ k: 'add', v, n });
export const append = (v: string, text: string): Op => ({ k: 'append', v, text });
export const cas = (v: string, expect: Value, value: Value): Op => ({ k: 'cas', v, expect, value });
export const acquire = (r: string, mode: 'x' | 's' = 'x', timeout?: number): Op => ({ k: 'acquire', r, mode, timeout });
export const tryAcquire = (r: string): Op => ({ k: 'try', r });
export const release = (r: string): Op => ({ k: 'release', r });
export const put = (q: string, item: Value): Op => ({ k: 'put', q, item });
export const take = (q: string): Op => ({ k: 'take', q });
export const offer = (q: string, item: Value): Op => ({ k: 'offer', q, item });
export const poll = (q: string): Op => ({ k: 'poll', q });
/** Marcam a entrada e a saída de uma região observada (não gastam tempo) */
export const enter: Op = { k: 'enter' };
export const leave: Op = { k: 'leave' };

export type TaskState = 'ready' | 'running' | 'waiting' | 'sleeping' | 'done';
export type Policy = 'round-robin' | 'random' | 'priority' | 'aging';

export interface TaskSpec {
  name: string;
  body: () => Body;
  priority?: number;
  /** Tarefa de serviço: não impede o fim da execução */
  daemon?: boolean;
}

export interface SimSpec {
  tasks: TaskSpec[];
  vars?: Record<string, Value>;
  /** Permissões por recurso (1 = mutex) */
  resources?: Record<string, number>;
  /** Capacidade por fila */
  queues?: Record<string, number>;
  cores: number;
  policy: Policy;
  seed: number;
  horizon: number;
  /** Ao detectar um ciclo, escolhe uma vítima, libera seus recursos e a reinicia */
  recover?: boolean;
}

export type EventKind = 'acquire' | 'wait' | 'release' | 'timeout' | 'denied' | 'lost' | 'retry' | 'dropped' | 'empty' | 'deadlock' | 'victim' | 'done';

export interface SimEvent {
  tick: number;
  kind: EventKind;
  task: string;
  target?: string;
}

/** Operação exibida na linha do tempo */
export type OpKind = Op['k'] | 'idle';

export interface TaskView {
  state: TaskState;
  op: OpKind;
  target?: string;
}

export interface ResourceView {
  id: string;
  permits: number;
  holders: string[];
  waiting: string[];
  shared: boolean;
}

export interface QueueView {
  id: string;
  capacity: number;
  items: Value[];
  waiting: string[];
}

export interface Frame {
  tick: number;
  tasks: TaskView[];
  vars: Record<string, Value>;
  resources: ResourceView[];
  queues: QueueView[];
  events: SimEvent[];
  /** Nomes das tarefas no ciclo de espera, se houver */
  cycle: string[];
}

export interface TaskStats {
  run: number;
  ready: number;
  waiting: number;
  sleeping: number;
  /** Maior sequência de tiques sem executar */
  longestWait: number;
}

export type Outcome = 'finished' | 'deadlock' | 'stuck' | 'horizon';

export interface Run {
  names: string[];
  frames: Frame[];
  outcome: Outcome;
  /** Tiques até o fim */
  ticks: number;
  counts: Record<EventKind, number>;
  stats: TaskStats[];
  /** Máximo de tarefas ao mesmo tempo na região observada */
  maxInside: number;
  deadlocks: number;
}

interface Holder {
  task: number;
  mode: 'x' | 's';
}

interface Resource {
  id: string;
  permits: number;
  holders: Holder[];
  queue: Holder[];
}

interface Queue {
  id: string;
  capacity: number;
  items: Value[];
  takers: number[];
  putters: { task: number; item: Value }[];
}

interface Task {
  spec: TaskSpec;
  gen: Body;
  state: TaskState;
  view: TaskView;
  result: OpResult;
  /** Tiques restantes da operação longa */
  left: number;
  wakeAt: number;
  deadline: number;
  lastRun: number;
  readySince: number;
  idle: number;
  seen: Map<string, number>;
  stats: TaskStats;
}

// #region snippet:wait-graph
/**
 * Grafo de espera: A → B quando A aguarda um recurso que B segura.
 * Um ciclo nesse grafo é um deadlock (com uma unidade por recurso).
 */
export function findCycle(waitsFor: ReadonlyMap<number, readonly number[]>): number[] {
  const state = new Map<number, 'open' | 'closed'>();
  const path: number[] = [];
  const visit = (node: number): number[] => {
    if (state.get(node) === 'closed') return [];
    if (state.get(node) === 'open') return path.slice(path.indexOf(node));
    state.set(node, 'open');
    path.push(node);
    for (const next of waitsFor.get(node) ?? []) {
      const cycle = visit(next);
      if (cycle.length) return cycle;
    }
    path.pop();
    state.set(node, 'closed');
    return [];
  };
  for (const node of waitsFor.keys()) {
    const cycle = visit(node);
    if (cycle.length) return cycle;
  }
  return [];
}
// #endregion

const AGING_EVERY = 1; // tiques de espera que valem um ponto de prioridade

/** Executa a simulação inteira e devolve um quadro por tique */
export function simulate(spec: SimSpec): Run {
  const random = rng(spec.seed);
  const vars: Record<string, Value> = { ...spec.vars };
  const versions = new Map<string, number>();
  const resources: Resource[] = Object.entries(spec.resources ?? {}).map(([id, permits]) => ({ id, permits, holders: [], queue: [] }));
  const queues: Queue[] = Object.entries(spec.queues ?? {}).map(([id, capacity]) => ({ id, capacity, items: [], takers: [], putters: [] }));
  const resource = (id: string) => resources.find((r) => r.id === id)!;
  const queue = (id: string) => queues.find((q) => q.id === id)!;
  const counts = { acquire: 0, wait: 0, release: 0, timeout: 0, denied: 0, lost: 0, retry: 0, dropped: 0, empty: 0, deadlock: 0, victim: 0, done: 0 } as Record<EventKind, number>;
  const frames: Frame[] = [];
  const inside = new Set<number>();
  let maxInside = 0;
  let deadlocks = 0;
  let events: SimEvent[] = [];
  let tick = 0;

  const tasks: Task[] = spec.tasks.map((t) => ({
    spec: t,
    gen: t.body(),
    state: 'ready',
    view: { state: 'ready', op: 'idle' },
    result: undefined,
    left: 0,
    wakeAt: 0,
    deadline: Infinity,
    lastRun: -1,
    readySince: 0,
    idle: 0,
    seen: new Map(),
    stats: { run: 0, ready: 0, waiting: 0, sleeping: 0, longestWait: 0 },
  }));
  const name = (i: number) => tasks[i].spec.name;
  const emit = (kind: EventKind, i: number, target?: string) => {
    counts[kind]++;
    events.push({ tick, kind, task: name(i), target });
  };
  const wake = (i: number, result: OpResult) => {
    const t = tasks[i];
    t.state = 'ready';
    t.result = result;
    t.deadline = Infinity;
    t.readySince = tick;
  };
  const touch = (i: number, v: string) => {
    versions.set(v, (versions.get(v) ?? 0) + 1);
    tasks[i].seen.set(v, versions.get(v)!);
  };

  // #region snippet:locks
  /** Um recurso aceita vários donos compartilhados (leitura) ou até `permits` donos exclusivos */
  const fits = (r: Resource, mode: 'x' | 's') =>
    mode === 's' ? r.holders.every((h) => h.mode === 's') : r.holders.length < r.permits && r.holders.every((h) => h.mode === 'x');

  /** Entrega o recurso em ordem de chegada; leitores seguidos entram juntos */
  const grant = (r: Resource) => {
    while (r.queue.length && fits(r, r.queue[0].mode)) {
      const next = r.queue.shift()!;
      r.holders.push(next);
      emit('acquire', next.task, r.id);
      wake(next.task, true);
    }
  };

  const releaseOf = (i: number, r: Resource) => {
    const at = r.holders.findIndex((h) => h.task === i);
    if (at < 0) return;
    r.holders.splice(at, 1);
    emit('release', i, r.id);
    grant(r);
  };
  // #endregion

  const block = (i: number, deadline = Infinity) => {
    tasks[i].state = 'waiting';
    tasks[i].deadline = deadline;
  };

  /** Executa uma operação; devolve false quando a tarefa ficou bloqueada */
  const exec = (i: number, op: Op): void => {
    const t = tasks[i];
    switch (op.k) {
      case 'work':
        t.left = op.ticks - 1;
        break;
      case 'sleep':
        t.state = 'sleeping';
        t.wakeAt = tick + op.ticks;
        break;
      case 'read':
        t.seen.set(op.v, versions.get(op.v) ?? 0);
        t.result = vars[op.v];
        break;
      case 'write':
        // Outra tarefa gravou depois da leitura desta: a gravação anterior se perde
        if (t.seen.has(op.v) && t.seen.get(op.v) !== (versions.get(op.v) ?? 0)) emit('lost', i, op.v);
        vars[op.v] = op.value;
        touch(i, op.v);
        break;
      case 'add':
        vars[op.v] = (vars[op.v] as number) + op.n;
        touch(i, op.v);
        t.result = vars[op.v];
        break;
      case 'append':
        vars[op.v] = `${vars[op.v]}${op.text}`;
        touch(i, op.v);
        break;
      case 'cas': {
        const ok = vars[op.v] === op.expect;
        if (ok) {
          vars[op.v] = op.value;
          touch(i, op.v);
        } else emit('retry', i, op.v);
        t.result = ok;
        break;
      }
      case 'acquire': {
        const r = resource(op.r);
        if (!r.queue.length && fits(r, op.mode)) {
          r.holders.push({ task: i, mode: op.mode });
          emit('acquire', i, r.id);
          t.result = true;
        } else {
          r.queue.push({ task: i, mode: op.mode });
          emit('wait', i, r.id);
          block(i, op.timeout === undefined ? Infinity : tick + op.timeout);
        }
        break;
      }
      case 'try': {
        const r = resource(op.r);
        const ok = !r.queue.length && fits(r, 'x');
        if (ok) r.holders.push({ task: i, mode: 'x' });
        emit(ok ? 'acquire' : 'denied', i, r.id);
        t.result = ok;
        break;
      }
      case 'release':
        releaseOf(i, resource(op.r));
        break;
      case 'put': {
        const q = queue(op.q);
        if (q.takers.length) wake(q.takers.shift()!, op.item);
        else if (q.items.length < q.capacity) q.items.push(op.item);
        else {
          q.putters.push({ task: i, item: op.item });
          emit('wait', i, q.id);
          block(i);
        }
        break;
      }
      case 'take': {
        const q = queue(op.q);
        if (q.items.length) {
          t.result = q.items.shift();
          const p = q.putters.shift();
          if (p) {
            q.items.push(p.item);
            wake(p.task, undefined);
          }
        } else {
          q.takers.push(i);
          block(i);
        }
        break;
      }
      case 'offer': {
        const q = queue(op.q);
        const ok = q.items.length < q.capacity;
        if (ok) q.items.push(op.item);
        else emit('dropped', i, q.id);
        t.result = ok;
        break;
      }
      case 'poll': {
        const q = queue(op.q);
        if (!q.items.length) emit('empty', i, q.id);
        t.result = q.items.shift();
        break;
      }
      case 'enter':
        inside.add(i);
        maxInside = Math.max(maxInside, inside.size);
        t.result = inside.size;
        break;
      case 'leave':
        inside.delete(i);
        break;
    }
  };

  const targetOf = (op: Op): string | undefined => ('v' in op ? op.v : 'r' in op ? op.r : 'q' in op ? op.q : undefined);

  const stepTask = (i: number): void => {
    const t = tasks[i];
    t.lastRun = tick;
    if (t.left > 0) {
      t.left--;
      t.view = { state: 'running', op: 'work' };
      return;
    }
    for (;;) {
      const next = t.gen.next(t.result);
      if (next.done) {
        t.state = 'done';
        t.view = { state: 'done', op: 'idle' };
        emit('done', i);
        return;
      }
      t.result = undefined;
      exec(i, next.value);
      if (next.value.k === 'enter' || next.value.k === 'leave') continue;
      t.view = { state: t.state === 'ready' ? 'running' : t.state, op: next.value.k, target: targetOf(next.value) };
      return;
    }
  };

  // #region snippet:scheduler
  /** Escolhe quem executa neste tique, conforme a política */
  const choose = (): number[] => {
    const ready = tasks.map((_, i) => i).filter((i) => tasks[i].state === 'ready');
    const priority = (i: number) => {
      const base = tasks[i].spec.priority ?? 0;
      // Envelhecimento: quem espera ganha prioridade aos poucos
      return spec.policy === 'aging' ? base + Math.floor(tasks[i].idle / AGING_EVERY) : base;
    };
    if (spec.policy === 'random') {
      const keys = new Map(ready.map((i) => [i, random()]));
      ready.sort((a, b) => keys.get(a)! - keys.get(b)!);
    } else {
      const byPriority = spec.policy === 'priority' || spec.policy === 'aging';
      ready.sort((a, b) => (byPriority ? priority(b) - priority(a) : 0) || tasks[a].lastRun - tasks[b].lastRun || a - b);
    }
    return ready.slice(0, spec.cores);
  };
  // #endregion

  const detect = (): number[] => {
    const graph = new Map<number, number[]>();
    for (const r of resources) for (const w of r.queue) graph.set(w.task, [...(graph.get(w.task) ?? []), ...r.holders.map((h) => h.task)]);
    return findCycle(graph);
  };

  // #region snippet:victim
  /** Recuperação: a vítima solta o que segura, sai das filas e recomeça depois de um intervalo */
  const abort = (i: number) => {
    const t = tasks[i];
    for (const r of resources) r.queue = r.queue.filter((w) => w.task !== i);
    for (const r of resources) releaseOf(i, r);
    inside.delete(i);
    t.gen = t.spec.body();
    t.result = undefined;
    t.left = 0;
    t.state = 'sleeping';
    t.deadline = Infinity;
    t.wakeAt = tick + 5;
    t.view = { state: 'sleeping', op: 'sleep' };
    emit('victim', i);
  };
  // #endregion

  let outcome: Outcome = 'horizon';
  let knownCycle = '';
  while (tick < spec.horizon) {
    tick++;
    events = [];
    tasks.forEach((t, i) => {
      if (t.state === 'sleeping' && tick >= t.wakeAt) wake(i, undefined);
      if (t.state === 'waiting' && tick >= t.deadline) {
        for (const r of resources) {
          const mine = r.queue.find((w) => w.task === i);
          if (!mine) continue;
          r.queue = r.queue.filter((w) => w !== mine);
          emit('timeout', i, r.id);
          grant(r);
        }
        wake(i, false);
      }
    });
    const chosen = choose();
    for (const i of chosen) stepTask(i);

    let cycle = detect();
    const key = [...cycle].sort().join();
    if (cycle.length && key !== knownCycle) {
      deadlocks++;
      emit('deadlock', cycle[0]);
    }
    knownCycle = key;
    const shown = cycle.map(name);
    if (cycle.length && spec.recover) {
      abort(Math.max(...cycle));
      cycle = [];
      knownCycle = '';
    }

    tasks.forEach((t, i) => {
      const ran = chosen.includes(i);
      if (!ran) {
        if (t.state === 'ready') t.view = { state: 'ready', op: 'idle' };
        else if (t.state !== 'waiting' && t.state !== 'sleeping') t.view = { state: t.state, op: 'idle' };
      }
      const s = t.view.state;
      if (s === 'running') t.stats.run++;
      else if (s !== 'done') t.stats[s]++;
      t.idle = s === 'ready' || s === 'waiting' ? t.idle + 1 : 0;
      t.stats.longestWait = Math.max(t.stats.longestWait, t.idle);
    });

    frames.push({
      tick,
      tasks: tasks.map((t) => ({ ...t.view })),
      vars: { ...vars },
      resources: resources.map((r) => ({ id: r.id, permits: r.permits, holders: r.holders.map((h) => name(h.task)), waiting: r.queue.map((w) => name(w.task)), shared: r.holders.some((h) => h.mode === 's') })),
      queues: queues.map((q) => ({ id: q.id, capacity: q.capacity, items: [...q.items], waiting: [...q.takers, ...q.putters.map((p) => p.task)].map(name) })),
      events,
      cycle: shown,
    });

    const pending = tasks.filter((t) => t.state !== 'done');
    const movable = pending.some((t) => t.state === 'ready' || t.state === 'sleeping' || t.deadline < Infinity);
    if (!movable) {
      outcome = pending.every((t) => t.spec.daemon) ? 'finished' : cycle.length ? 'deadlock' : 'stuck';
      break;
    }
  }
  return { names: spec.tasks.map((t) => t.name), frames, outcome, ticks: frames.length, counts, stats: tasks.map((t) => t.stats), maxInside, deadlocks };
}
