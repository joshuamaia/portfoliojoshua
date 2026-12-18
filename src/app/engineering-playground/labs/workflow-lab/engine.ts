import { rng } from '../architecture-lab/sim.parts';
import { BEHAVIORS } from './behaviors';
import { ANALYSTS, Strategy, assign } from './distribution';
import { ExpressionError, evaluate, evaluateCondition, parseAssignments } from './expression';
import { FlowNode, PRIORITY_WEIGHT, Priority, ProcessDef, Specialty, Value, Variables, parseDuration } from './workflow.model';

export const ENGINE_LIMITS = { instances: 20, steps: 400, tokens: 40, history: 600, workers: 2, attempts: 3, variables: 40 };

export type InstanceStatus = 'running' | 'incident' | 'completed' | 'cancelled' | 'failed';
export type IncidentCode = 'no-condition' | 'expression' | 'service' | 'cycle' | 'deadlock' | 'tokens';
/** ready: pronto para executar; join: aguarda os outros ramos; os demais aguardam tarefa, serviço ou tempo */
export type TokenState = 'ready' | 'task' | 'job' | 'timer' | 'join' | 'incident';

export interface Token {
  id: number;
  node: string;
  state: TokenState;
  /** Fluxo por onde chegou (o join espera um token por fluxo de entrada) */
  via?: string;
  dueAt?: number;
  incident?: { code: IncidentCode; detail: string };
}

export interface Instance {
  id: number;
  status: InstanceStatus;
  priority: Priority;
  variables: Variables;
  tokens: Token[];
  startedAt: number;
  endedAt?: number;
  steps: number;
  incident?: { code: IncidentCode; detail: string };
  /** Caminho percorrido, para o destaque no diagrama */
  visited: Set<string>;
  flows: Set<string>;
}

export interface HumanTask {
  id: number;
  instance: number;
  token: number;
  node: string;
  name: string;
  kind: 'user' | 'manual';
  decision?: string;
  specialty?: Specialty;
  priority: Priority;
  minutes: number;
  analyst: string;
  state: 'pending' | 'progress' | 'done' | 'cancelled';
  createdAt: number;
  startedAt?: number;
  doneAt?: number;
  outcome?: boolean;
}

export interface Job {
  id: number;
  instance: number;
  token: number;
  node: string;
  name: string;
  state: 'queued' | 'running' | 'retry' | 'done' | 'failed' | 'cancelled';
  attempt: number;
  minutes: number;
  /** Fim da execução ou do intervalo antes da nova tentativa */
  at?: number;
}

export type HistoryKind =
  | 'started' | 'task-created' | 'task-done' | 'job-queued' | 'job-done' | 'job-retry' | 'timer-set' | 'timer-fired' | 'script'
  | 'decision' | 'split' | 'join-wait' | 'join' | 'completed' | 'cancelled' | 'incident' | 'variable' | 'retried';

export interface HistoryEntry {
  n: number;
  at: number;
  instance: number;
  kind: HistoryKind;
  node?: string;
  detail?: string;
}

export interface EngineOptions {
  strategy: Strategy;
  /** Analistas simulados concluem as tarefas sozinhos; desligado, quem conclui é o visitante */
  autoAnalysts: boolean;
  /** Chance de falha de cada execução de serviço (0 a 1) */
  failureRate: number;
}

const format = (vars: Variables): string => Object.entries(vars).map(([k, v]) => `${k} = ${v}`).join(', ');

/**
 * Motor de simulação do subconjunto BPMN: tokens percorrem o modelo, um evento por vez. Não
 * conhece tela, diagrama nem relógio real: cada `step()` executa um token pronto ou, quando
 * nenhum está pronto, avança o tempo simulado até o próximo evento. Mesma semente, mesma execução.
 */
export class WorkflowEngine {
  clock = 0;
  readonly instances: Instance[] = [];
  readonly tasks: HumanTask[] = [];
  readonly jobs: Job[] = [];
  readonly history: HistoryEntry[] = [];
  /** A próxima execução de serviço falha (botão "simular falha") */
  failNext = false;

  private seq = 0;
  private events = 0;
  private turn = 0;
  private readonly random: () => number;

  constructor(
    readonly def: ProcessDef,
    public options: EngineOptions,
    seed = 7,
  ) {
    this.random = rng(seed);
  }

  start(variables: Variables, priority: Priority = 'normal'): Instance | null {
    const start = [...this.def.nodes.values()].find((n) => n.type === 'start');
    if (!start || this.instances.length >= ENGINE_LIMITS.instances) return null;
    const instance: Instance = { id: this.instances.length + 1, status: 'running', priority, variables: { ...variables }, tokens: [{ id: ++this.seq, node: start.id, state: 'ready' }], startedAt: this.clock, steps: 0, visited: new Set(), flows: new Set() };
    this.instances.push(instance);
    this.log(instance, 'started', start.id, format(variables));
    return instance;
  }

  // #region snippet:engine-step
  /** Executa o próximo evento. Devolve false quando só resta esperar por uma pessoa (ou acabou). */
  step(): boolean {
    const ready = this.nextReady();
    if (ready) {
      this.execute(ready.instance, ready.token);
      this.settle(ready.instance);
      return true;
    }
    const event = this.nextTimed();
    if (!event) return false;
    this.clock = Math.max(this.clock, event.at);
    event.run();
    this.dispatch();
    return true;
  }

  /** Token pronto mais antigo, entre todas as instâncias */
  private nextReady(): { instance: Instance; token: Token } | null {
    let best: { instance: Instance; token: Token } | null = null;
    for (const instance of this.instances) {
      if (!isOpen(instance)) continue;
      for (const token of instance.tokens) if (token.state === 'ready' && (!best || token.id < best.token.id)) best = { instance, token };
    }
    return best;
  }

  /** Evento de tempo mais próximo: temporizador, serviço ou analista simulado terminando */
  private nextTimed(): { at: number; run: () => void } | null {
    let best: { at: number; run: () => void } | null = null;
    const offer = (at: number, run: () => void) => {
      if (!best || at < best.at) best = { at, run };
    };
    for (const instance of this.instances) {
      if (!isOpen(instance)) continue;
      for (const token of instance.tokens) if (token.state === 'timer') offer(token.dueAt!, () => this.fireTimer(instance, token));
    }
    for (const job of this.jobs) if (job.state === 'running' || job.state === 'retry') offer(job.at!, () => (job.state === 'retry' ? (job.state = 'queued') : this.finishJob(job)));
    if (this.options.autoAnalysts) for (const task of this.tasks) if (task.state === 'progress') offer(task.startedAt! + task.minutes, () => this.finishTask(task, task.decision ? this.random() < 0.7 : undefined));
    return best;
  }
  // #endregion

  /** Conclui uma tarefa humana; `approved` grava a variável de decisão da tarefa */
  completeTask(id: number, approved?: boolean): boolean {
    const task = this.tasks.find((t) => t.id === id);
    if (!task || (task.state !== 'pending' && task.state !== 'progress') || (task.decision && approved === undefined)) return false;
    this.finishTask(task, approved);
    this.dispatch();
    return true;
  }

  cancel(id: number): boolean {
    const instance = this.find(id);
    if (!instance || !isOpen(instance)) return false;
    this.close(instance, 'cancelled');
    this.log(instance, 'cancelled');
    this.dispatch();
    return true;
  }

  /** Depois de corrigir variáveis ou a causa da falha, devolve ao fluxo os tokens parados */
  retry(id: number): boolean {
    const instance = this.find(id);
    if (instance?.status !== 'incident') return false;
    for (const token of instance.tokens) {
      if (token.state !== 'incident') continue;
      token.state = 'ready';
      token.incident = undefined;
    }
    instance.status = 'running';
    instance.incident = undefined;
    this.log(instance, 'retried');
    return true;
  }

  setVariable(id: number, name: string, value: Value): boolean {
    const instance = this.find(id);
    if (!instance || !isOpen(instance) || (!Object.hasOwn(instance.variables, name) && Object.keys(instance.variables).length >= ENGINE_LIMITS.variables)) return false;
    instance.variables = { ...instance.variables, [name]: value };
    this.log(instance, 'variable', undefined, `${name} = ${value}`);
    return true;
  }

  /** Nada mais avança sozinho e nenhuma instância aguarda alguém */
  finished(): boolean {
    return this.instances.length > 0 && this.instances.every((i) => !isOpen(i));
  }

  // ---------- Execução de um token ----------

  private execute(instance: Instance, token: Token): void {
    const node = this.def.nodes.get(token.node)!;
    instance.visited.add(node.id);
    // Ciclos são permitidos no BPMN; o limite impede que um ciclo sem saída rode para sempre
    if (++instance.steps > ENGINE_LIMITS.steps) return this.fail(instance, 'cycle', node.name);
    switch (node.type) {
      case 'start':
        return this.leave(instance, token, node.outgoing);
      case 'end':
        instance.tokens = instance.tokens.filter((t) => t !== token);
        return;
      case 'user':
      case 'manual':
        return this.createTask(instance, token, node);
      case 'service':
        token.state = 'job';
        this.jobs.push({ id: ++this.seq, instance: instance.id, token: token.id, node: node.id, name: node.name, state: 'queued', attempt: 1, minutes: node.minutes });
        this.log(instance, 'job-queued', node.id);
        return this.dispatch();
      case 'script':
        return this.runScript(instance, token, node);
      case 'timer':
        token.state = 'timer';
        token.dueAt = this.clock + parseDuration(node.duration)!;
        return this.log(instance, 'timer-set', node.id, node.duration);
      case 'exclusive':
        return this.decide(instance, token, node);
      case 'parallel':
        return this.synchronize(instance, token, node);
    }
  }

  // #region snippet:gateways
  /** Exclusive Gateway: segue o primeiro fluxo verdadeiro, na ordem do modelo, ou o fluxo padrão */
  private decide(instance: Instance, token: Token, node: FlowNode): void {
    if (node.outgoing.length === 1) return this.leave(instance, token, node.outgoing);
    try {
      const options = node.outgoing.filter((id) => id !== node.defaultFlow);
      const chosen = options.find((id) => evaluateCondition(this.def.flows.get(id)!.condition ?? '', instance.variables)) ?? node.defaultFlow;
      if (!chosen) return this.hold(instance, token, 'no-condition', node.name);
      const flow = this.def.flows.get(chosen)!;
      this.log(instance, 'decision', node.id, flow.name || flow.condition || flow.id);
      this.leave(instance, token, [chosen]);
    } catch (e) {
      this.hold(instance, token, 'expression', e instanceof ExpressionError ? `${e.code} ${e.detail}` : String(e));
    }
  }

  /** Parallel Gateway: espera um token de cada entrada, funde todos e cria um por saída */
  private synchronize(instance: Instance, token: Token, node: FlowNode): void {
    if (node.incoming.length > 1) {
      token.state = 'join';
      const arrived = node.incoming.map((flow) => instance.tokens.find((t) => t.state === 'join' && t.node === node.id && t.via === flow));
      const missing = arrived.filter((t) => !t).length;
      if (missing) return this.log(instance, 'join-wait', node.id, `${arrived.length - missing}/${arrived.length}`);
      instance.tokens = instance.tokens.filter((t) => t === token || !arrived.includes(t));
      this.log(instance, 'join', node.id, `${arrived.length}/${arrived.length}`);
    }
    if (node.outgoing.length > 1) this.log(instance, 'split', node.id, String(node.outgoing.length));
    this.leave(instance, token, node.outgoing);
  }

  /** O token segue pelo primeiro fluxo; os demais fluxos recebem tokens novos */
  private leave(instance: Instance, token: Token, flows: string[]): void {
    if (instance.tokens.length + flows.length - 1 > ENGINE_LIMITS.tokens) return this.fail(instance, 'tokens', this.def.nodes.get(token.node)!.name);
    flows.forEach((id, i) => {
      const t: Token = i === 0 ? token : { id: 0, node: '', state: 'ready' };
      if (i > 0) instance.tokens.push(t);
      Object.assign(t, { id: ++this.seq, node: this.def.flows.get(id)!.target, via: id, state: 'ready', dueAt: undefined });
      instance.flows.add(id);
    });
  }
  // #endregion

  private runScript(instance: Instance, token: Token, node: FlowNode): void {
    try {
      const next = { ...instance.variables };
      const changed: Variables = {};
      for (const { name, expression } of parseAssignments(node.assign ?? '')) changed[name] = next[name] = evaluate(expression, next);
      instance.variables = next;
      this.log(instance, 'script', node.id, format(changed));
      this.leave(instance, token, node.outgoing);
    } catch (e) {
      this.hold(instance, token, 'expression', e instanceof ExpressionError ? `${e.code} ${e.detail}` : String(e));
    }
  }

  private createTask(instance: Instance, token: Token, node: FlowNode): void {
    const priority = node.priority ?? instance.priority;
    const open = this.tasks.filter((t) => t.state === 'pending' || t.state === 'progress');
    const analyst = assign(this.options.strategy, { specialty: node.specialty, priority }, open, this.turn++);
    token.state = 'task';
    this.tasks.push({ id: ++this.seq, instance: instance.id, token: token.id, node: node.id, name: node.name, kind: node.type === 'manual' ? 'manual' : 'user', decision: node.decision, specialty: node.specialty, priority, minutes: node.minutes, analyst, state: 'pending', createdAt: this.clock });
    this.log(instance, 'task-created', node.id, ANALYSTS.find((a) => a.id === analyst)!.name);
    this.dispatch();
  }

  // ---------- Conclusões ----------

  private finishTask(task: HumanTask, approved?: boolean): void {
    const instance = this.find(task.instance)!;
    const token = instance.tokens.find((t) => t.id === task.token)!;
    task.state = 'done';
    task.startedAt ??= this.clock;
    task.doneAt = this.clock;
    task.outcome = approved;
    if (task.decision) instance.variables = { ...instance.variables, [task.decision]: approved! };
    this.log(instance, 'task-done', task.node, task.decision ? `${task.decision} = ${approved}` : undefined);
    this.leave(instance, token, this.def.nodes.get(task.node)!.outgoing);
  }

  private finishJob(job: Job): void {
    const instance = this.find(job.instance)!;
    const token = instance.tokens.find((t) => t.id === job.token)!;
    const node = this.def.nodes.get(job.node)!;
    const fails = this.failNext || this.random() < this.options.failureRate;
    this.failNext = false;
    if (!fails) {
      const output = BEHAVIORS[node.behavior!].run(instance.variables, this.random);
      instance.variables = { ...instance.variables, ...output };
      job.state = 'done';
      this.log(instance, 'job-done', node.id, format(output));
      return this.leave(instance, token, node.outgoing);
    }
    if (job.attempt >= ENGINE_LIMITS.attempts) {
      job.state = 'failed';
      return this.hold(instance, token, 'service', `${node.name} (${job.attempt}×)`);
    }
    // Nova tentativa com espera crescente: 2, 4… minutos simulados
    job.at = this.clock + 2 ** job.attempt;
    job.state = 'retry';
    this.log(instance, 'job-retry', node.id, `${job.attempt}/${ENGINE_LIMITS.attempts}`);
    job.attempt++;
  }

  private fireTimer(instance: Instance, token: Token): void {
    this.log(instance, 'timer-fired', token.node);
    this.leave(instance, token, this.def.nodes.get(token.node)!.outgoing);
  }

  // ---------- Estado das instâncias ----------

  /** Encerra a instância sem tokens e detecta o join que nunca será completado */
  private settle(instance: Instance): void {
    if (!isOpen(instance)) return;
    if (!instance.tokens.length) {
      instance.status = 'completed';
      instance.endedAt = this.clock;
      this.log(instance, 'completed', undefined, format(instance.variables));
    } else if (instance.tokens.every((t) => t.state === 'join')) {
      this.fail(instance, 'deadlock', this.def.nodes.get(instance.tokens[0].node)!.name);
    }
  }

  /** Incidente recuperável: o token para e os outros ramos continuam */
  private hold(instance: Instance, token: Token, code: IncidentCode, detail: string): void {
    token.state = 'incident';
    token.incident = instance.incident = { code, detail };
    instance.status = 'incident';
    this.log(instance, 'incident', token.node, detail);
  }

  /** Falha definitiva: ciclo excessivo, tokens demais ou junção impossível */
  private fail(instance: Instance, code: IncidentCode, detail: string): void {
    const node = instance.tokens[0]?.node;
    instance.incident = { code, detail };
    this.close(instance, 'failed');
    this.log(instance, 'incident', node, detail);
    this.dispatch();
  }

  private close(instance: Instance, status: InstanceStatus): void {
    instance.status = status;
    instance.endedAt = this.clock;
    instance.tokens = [];
    for (const t of this.tasks) if (t.instance === instance.id && (t.state === 'pending' || t.state === 'progress')) t.state = 'cancelled';
    for (const j of this.jobs) if (j.instance === instance.id && ['queued', 'running', 'retry'].includes(j.state)) j.state = 'cancelled';
  }

  /** Entrega trabalho a quem está livre: executores de serviço (fila FIFO) e analistas (fila por prioridade) */
  private dispatch(): void {
    for (const job of this.jobs) {
      if (this.jobs.filter((j) => j.state === 'running').length >= ENGINE_LIMITS.workers) break;
      if (job.state !== 'queued') continue;
      job.state = 'running';
      job.at = this.clock + job.minutes;
    }
    for (const a of ANALYSTS) {
      if (this.tasks.some((t) => t.analyst === a.id && t.state === 'progress')) continue;
      const next = queueOf(this.tasks, a.id)[0];
      if (!next) continue;
      next.state = 'progress';
      next.startedAt = this.clock;
    }
  }

  private find(id: number): Instance | undefined {
    return this.instances.find((i) => i.id === id);
  }

  private log(instance: Instance, kind: HistoryKind, node?: string, detail?: string): void {
    this.history.push({ n: ++this.events, at: this.clock, instance: instance.id, kind, node, detail });
    if (this.history.length > ENGINE_LIMITS.history) this.history.shift();
  }
}

export const isOpen = (i: Instance): boolean => i.status === 'running' || i.status === 'incident';

/** Tarefas pendentes de um analista: prioridade primeiro, depois ordem de chegada */
export const queueOf = (tasks: readonly HumanTask[], analyst: string): HumanTask[] =>
  tasks.filter((t) => t.analyst === analyst && t.state === 'pending').sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || a.id - b.id);

export interface AnalystLoad {
  id: string;
  name: string;
  specialties: Specialty[];
  queue: HumanTask[];
  current?: HumanTask;
  done: number;
  /** Minutos de trabalho em aberto */
  openMinutes: number;
}

export function teamLoad(tasks: readonly HumanTask[]): AnalystLoad[] {
  return ANALYSTS.map((a) => {
    const mine = tasks.filter((t) => t.analyst === a.id);
    const queue = queueOf(mine, a.id);
    const current = mine.find((t) => t.state === 'progress');
    return { ...a, queue, current, done: mine.filter((t) => t.state === 'done').length, openMinutes: [...queue, ...(current ? [current] : [])].reduce((s, t) => s + t.minutes, 0) };
  });
}

export interface Indicators {
  completed: number;
  open: number;
  incidents: number;
  pendingTasks: number;
  /** Tempo simulado médio do início ao fim das instâncias concluídas; null sem conclusões */
  cycle: number | null;
  /** Espera média em fila das tarefas humanas já iniciadas */
  wait: number | null;
}

export function indicators(engine: WorkflowEngine): Indicators {
  const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
  const done = engine.instances.filter((i) => i.status === 'completed');
  return {
    completed: done.length,
    open: engine.instances.filter(isOpen).length,
    incidents: engine.instances.filter((i) => i.status === 'incident' || i.status === 'failed').length,
    pendingTasks: engine.tasks.filter((t) => t.state === 'pending' || t.state === 'progress').length,
    cycle: mean(done.map((i) => i.endedAt! - i.startedAt)),
    wait: mean(engine.tasks.filter((t) => t.startedAt !== undefined).map((t) => t.startedAt! - t.createdAt)),
  };
}
