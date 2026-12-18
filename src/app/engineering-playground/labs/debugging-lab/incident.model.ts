import { L } from '../../../i18n/i18n';

export type Level = 'basic' | 'intermediate' | 'advanced';
export const LEVELS: readonly Level[] = ['basic', 'intermediate', 'advanced'];

export type IncidentCategory = 'database' | 'integration' | 'messaging' | 'resources' | 'security' | 'cache' | 'delivery' | 'frontend';
export const CATEGORIES: readonly IncidentCategory[] = ['database', 'integration', 'messaging', 'resources', 'security', 'cache', 'delivery', 'frontend'];

export const METRICS = ['latency', 'errors', 'throughput', 'cpu', 'memory', 'db', 'queue'] as const;
export type MetricId = (typeof METRICS)[number];

/** Como a métrica sai do valor normal e chega ao valor do incidente */
export type Shape = 'step' | 'ramp' | 'spiky' | 'saw';

export interface MetricSpec {
  normal: number;
  incident: number;
  shape?: Shape;
}

export type Health = 'up' | 'degraded' | 'down';

export interface ServiceStatus {
  name: string;
  health: Health;
}

export interface LogLine {
  /** Minutos relativos ao alerta (negativo = antes) */
  at: number;
  level: 'INFO' | 'WARN' | 'ERROR';
  service: string;
  text: string;
  /** Linha que aponta a causa raiz: citada no relatório */
  evidence?: boolean;
}

export interface Span {
  service: string;
  name: string;
  start: number;
  ms: number;
  error?: boolean;
  evidence?: boolean;
}

export interface TimelineEvent {
  at: number;
  kind: 'deploy' | 'config' | 'traffic' | 'alert' | 'job';
  text: L;
}

export interface Hypothesis {
  id: string;
  text: L;
  /** Por que a evidência confirma ou descarta a hipótese (mostrado depois da avaliação) */
  why: L;
  correct?: boolean;
}

/**
 * Consequência de uma ação, definida pela regra do cenário:
 * fix = corrige a causa; mitigate = alivia, mas não corrige; mask = esconde e volta;
 * none = não muda nada; worse = piora a métrica; break = provoca uma falha nova.
 */
export type Effect = 'fix' | 'mitigate' | 'mask' | 'none' | 'worse' | 'break';

export interface Action {
  id: string;
  text: L;
  effect: Effect;
  result: L;
  /** Métricas mais afetadas por worse/break (multiplicador sobre o valor do incidente) */
  impact?: Partial<Record<MetricId, number>>;
}

export interface Incident {
  id: string;
  category: IncidentCategory;
  level: Level;
  title: L;
  alert: L;
  context: L;
  services: ServiceStatus[];
  metrics: Partial<Record<MetricId, MetricSpec>>;
  logs: LogLine[];
  trace: { name: string; spans: Span[] };
  timeline: TimelineEvent[];
  hypotheses: Hypothesis[];
  actions: Action[];
  hints: L[];
  rootCause: L;
  explanation: L;
  solution: L;
  prevention: L[];
}
