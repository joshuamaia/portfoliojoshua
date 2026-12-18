import { L } from '../../../i18n/i18n';

export type NodeKind =
  | 'client'
  | 'frontend'
  | 'gateway'
  | 'bff'
  | 'lb'
  | 'service'
  | 'db'
  | 'cache'
  | 'broker'
  | 'queue'
  | 'worker'
  | 'external';

export type LbStrategy = 'round-robin' | 'least-connections' | 'random';
export const LB_STRATEGIES: readonly LbStrategy[] = ['round-robin', 'least-connections', 'random'];

/** Componente desenhado no diagrama. Estações processam requisições; os demais só aparecem */
export interface NodeSpec {
  id: string;
  kind: NodeKind;
  label: L;
  /** Posição em uma grade lógica (colunas × linhas) */
  x: number;
  y: number;
  station?: StationSpec;
  /** O nó exibe a fila de outra estação (ex.: a fila de mensagens dos consumidores) */
  mirrorQueueOf?: string;
}

export interface StationSpec {
  instances: number;
  /** Requisições simultâneas por instância */
  capacity: number;
  /** Tempo de serviço médio (ms simulados) */
  latency: number;
  /** Probabilidade de erro por atendimento (0..1) */
  failure: number;
  /** Fila máxima por instância; cheia → rejeição imediata (503) */
  queueSize: number;
  /** Fator de lentidão por instância (ex.: [1, 1, 2.5] = terceiro nó degradado) */
  slowFactors?: number[];
  /** Falhas demoram este múltiplo da latência (dependência que falha devagar, até estourar o timeout) */
  failSlow?: number;
}

/** Um passo do caminho da requisição */
export type Hop =
  | { type: 'call'; station: string }
  /** Cache aside: consulta o cache; acerto pula para `skipTo`, erro segue e no fim grava a chave */
  | { type: 'cache'; station: string; skipTo: number }
  | { type: 'fill'; station: string }
  /** Circuit Breaker protegendo os passos seguintes até `until` (exclusivo); aberto → fallback */
  | { type: 'breaker'; until: number }
  /** Publica no broker; o processamento continua de forma assíncrona em `asyncPlan` */
  | { type: 'publish'; station: string; asyncPlan: string };

export interface RequestType {
  id: string;
  label: L;
  weight: number;
  plan: Hop[];
}

export interface RetryPolicy {
  maxAttempts: number;
  baseDelay: number;
  /** Aplica jitter "full" (0..delay) para dessincronizar clientes */
  jitter: boolean;
}

export interface AutoscalePolicy {
  min: number;
  max: number;
  /** Utilização acima disso por `upChecks` verificações seguidas → +1 instância */
  high: number;
  low: number;
  upChecks: number;
  downChecks: number;
  /** Tempo de aquecimento antes de a instância receber tráfego */
  warmup: number;
}

export interface BreakerPolicy {
  window: number;
  minCalls: number;
  threshold: number;
  openMs: number;
  halfOpenCalls: number;
}

export interface Scenario {
  id: string;
  name: L;
  summary: L;
  /** O que observar ao executar o cenário */
  lessons: L[];
  nodes: NodeSpec[];
  edges: [string, string, 'sync' | 'async'][];
  requestTypes: RequestType[];
  asyncPlans?: Record<string, Hop[]>;
  /** Estação controlada pelos ajustes de latência, falha, instâncias, capacidade e fila */
  focus: string;
  defaults: { rps: number; timeout: number };
  retry?: RetryPolicy;
  autoscale?: AutoscalePolicy;
  breaker?: BreakerPolicy;
  cache?: { capacity: number; ttl: number; keys: number };
  /** Atraso de rede por salto (ms simulados) */
  network: number;
}

export interface Settings {
  rps: number;
  latency: number;
  failure: number;
  instances: number;
  capacity: number;
  queueSize: number;
  timeout: number;
  lb: LbStrategy;
}

export type Outcome = 'ok' | 'fallback' | 'error' | 'timeout' | 'rejected';
export const OUTCOMES: readonly Outcome[] = ['ok', 'fallback', 'error', 'timeout', 'rejected'];

export type BreakerState = 'closed' | 'open' | 'half-open';

/** Evento relevante para o log (texto montado na interface, no idioma atual) */
export type SimEvent =
  | { t: number; kind: 'breaker'; state: BreakerState }
  | { t: number; kind: 'instance-down' | 'instance-up' | 'scale-out' | 'scale-in' | 'warm'; station: string; instances: number }
  | { t: number; kind: 'queue-full'; station: string }
  | { t: number; kind: 'settings' };
