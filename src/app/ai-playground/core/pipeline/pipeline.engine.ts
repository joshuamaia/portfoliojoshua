import { componentDef } from './components';
import { EdgeCondition, Outcome, PipelineEdge, PipelineGraph, PipelineServices, PipelineState, StepRecordLite, StepStatus } from './pipeline.model';
import { PIPELINE_LIMITS, hasErrors, topologicalOrder, validatePipeline } from './pipeline.validate';

export interface RunOptions {
  /** Probabilidade de falha simulada por tentativa nos componentes sujeitos a falha (0–0,9) */
  failureRate: number;
  retries: number;
  /** Nós que sempre falham (simulação manual) */
  forcedFailures: ReadonlySet<string>;
  random: () => number;
  timeoutMs?: number;
}

export interface StepRecord extends StepRecordLite {
  outcome: Outcome | 'error' | null;
  summary: string;
  error?: string;
  /** Campos do estado escritos pela etapa */
  wrote: string[];
}

export type RunStatus = 'running' | 'done' | 'failed' | 'timeout';

const matches = (when: EdgeCondition, status: StepStatus | undefined, outcome: Outcome | 'error' | null | undefined): boolean => {
  if (status === 'failed') return when === 'error';
  if (status !== 'ok' && status !== 'fallback') return false;
  if (when === 'always') return true;
  return when === outcome;
};

// #region snippet:runner
/**
 * Executor do pipeline: percorre os nós em ordem topológica (DAG validado, portanto termina), ativa
 * um nó quando alguma aresta de entrada está ativa (condição satisfeita pelo resultado do nó de origem),
 * aplica falhas simuladas com retentativas e segue arestas "error" como fallback.
 */
export class PipelineRunner {
  readonly order: string[];
  readonly records: StepRecord[] = [];
  state: PipelineState = { notes: [] };
  status: RunStatus = 'running';
  private cursor = 0;
  private readonly statusOf = new Map<string, StepStatus>();
  private readonly outcomeOf = new Map<string, Outcome | 'error' | null>();
  private readonly started = performance.now();

  constructor(
    private readonly graph: PipelineGraph,
    private readonly services: PipelineServices,
    private readonly options: RunOptions,
  ) {
    const issues = validatePipeline(graph);
    if (hasErrors(issues)) throw new Error(`invalid-pipeline:${issues.filter((i) => i.severity === 'error').map((i) => i.code).join(',')}`);
    this.order = topologicalOrder(graph)!;
  }

  get finished(): boolean {
    return this.status !== 'running';
  }

  /** Próximo nó a executar (para destacar na tela antes do passo) */
  get nextNodeId(): string | null {
    return this.finished ? null : (this.order[this.cursor] ?? null);
  }

  /** Executa um nó; devolve o registro, ou null quando o pipeline terminou */
  async step(): Promise<StepRecord | null> {
    if (this.finished) return null;
    if (performance.now() - this.started > (this.options.timeoutMs ?? PIPELINE_LIMITS.runMs)) {
      this.status = 'timeout';
      return null;
    }
    const id = this.order[this.cursor++];
    if (id === undefined) {
      this.complete();
      return null;
    }
    const node = this.graph.nodes.find((n) => n.id === id)!;
    const def = componentDef(node.type)!;
    const incoming: PipelineEdge[] = this.graph.edges.filter((e) => e.to === id);
    const active = incoming.filter((e) => matches(e.when, this.statusOf.get(e.from), this.outcomeOf.get(e.from)));
    if (incoming.length && !active.length) return this.record({ nodeId: id, type: node.type, ms: 0, status: 'skipped', attempts: 0, outcome: null, summary: '', wrote: [] });
    const viaFallback = active.length > 0 && active.every((e) => e.when === 'error');

    const start = performance.now();
    let attempts = 0;
    let lastError = '';
    const retries = Math.min(PIPELINE_LIMITS.maxRetries, Math.max(0, this.options.retries));
    while (attempts <= retries) {
      attempts++;
      try {
        if (def.canFail && (this.options.forcedFailures.has(id) || this.options.random() < this.options.failureRate)) throw new Error('simulated-failure');
        const out = await def.run({ state: this.state, config: node.config, services: this.services, records: this.records, viaFallback });
        this.state = { ...this.state, ...out.patch, notes: out.patch.notes ?? this.state.notes };
        const outcome = out.outcome ?? 'ok';
        this.statusOf.set(id, viaFallback ? 'fallback' : 'ok');
        this.outcomeOf.set(id, outcome);
        const rec = this.record({ nodeId: id, type: node.type, ms: performance.now() - start, status: viaFallback ? 'fallback' : 'ok', attempts, outcome, summary: out.summary, wrote: Object.keys(out.patch).filter((k) => k !== 'notes') });
        if (this.cursor >= this.order.length) this.complete();
        return rec;
      } catch (e) {
        lastError = e instanceof Error ? e.message : String(e);
      }
    }
    this.statusOf.set(id, 'failed');
    this.outcomeOf.set(id, 'error');
    const rec = this.record({ nodeId: id, type: node.type, ms: performance.now() - start, status: 'failed', attempts, outcome: 'error', summary: '', error: lastError, wrote: [] });
    const fallback = this.graph.edges.some((e) => e.from === id && e.when === 'error');
    if (!fallback) {
      this.status = 'failed';
      this.state = { ...this.state, notes: [...this.state.notes, `${node.type}: ${lastError}`] };
    } else if (this.cursor >= this.order.length) this.complete();
    return rec;
  }

  async runAll(onStep?: (r: StepRecord) => void): Promise<RunStatus> {
    for (let guard = 0; guard <= this.order.length && !this.finished; guard++) {
      const r = await this.step();
      if (r) onStep?.(r);
    }
    if (!this.finished) this.complete();
    return this.status;
  }

  /** Arestas percorridas (para animar o fluxo) */
  activeEdges(): string[] {
    return this.graph.edges.filter((e) => this.statusOf.has(e.from) && this.statusOf.get(e.to) !== undefined && this.statusOf.get(e.to) !== 'skipped' && matches(e.when, this.statusOf.get(e.from), this.outcomeOf.get(e.from))).map((e) => e.id);
  }

  private complete(): void {
    if (this.finished) return;
    this.status = this.state.output !== undefined ? 'done' : 'failed';
    // Cache aside: num miss, a saída final é gravada para a próxima consulta igual,
    // exceto recusas e respostas degradadas (alguma etapa falhou e o fluxo seguiu pelo fallback)
    const degraded = this.records.some((r) => r.status === 'failed' || r.status === 'fallback');
    if (this.state.cacheKey && this.state.output && this.state.completion?.source !== 'refusal' && !degraded) this.services.cache.set(this.state.cacheKey, this.state.output);
  }

  private record(r: StepRecord): StepRecord {
    if (r.status === 'skipped') this.statusOf.set(r.nodeId, 'skipped');
    this.records.push(r);
    if (this.cursor >= this.order.length && r.status === 'skipped') this.complete();
    return r;
  }
}
// #endregion
