/** Namespace dos atributos de simulação guardados no próprio XML BPMN (sim:behavior, sim:minutes…) */
export const SIM_NS = 'urn:workflow-lab:simulation';
export const BPMN_NS = 'http://www.omg.org/spec/BPMN/20100524/MODEL';
export const DI_NS = 'http://www.omg.org/spec/BPMN/20100524/DI';

/** Subconjunto do BPMN 2.0 aceito pelo simulador */
export const NODE_TYPES = ['start', 'end', 'user', 'service', 'manual', 'script', 'exclusive', 'parallel', 'timer'] as const;
export type NodeType = (typeof NODE_TYPES)[number];

export const SPECIALTIES = ['finance', 'documents', 'people', 'support', 'technology', 'insurance'] as const;
export type Specialty = (typeof SPECIALTIES)[number];

export const PRIORITIES = ['low', 'normal', 'high'] as const;
export type Priority = (typeof PRIORITIES)[number];
export const PRIORITY_WEIGHT: Record<Priority, number> = { low: 1, normal: 2, high: 3 };

export type Value = number | string | boolean;
export type Variables = Record<string, Value>;

export interface FlowNode {
  id: string;
  type: NodeType;
  name: string;
  incoming: string[];
  outgoing: string[];
  lane?: string;
  /** Fluxo padrão do gateway exclusivo */
  defaultFlow?: string;
  /** Tarefa automática: comportamento simulado predefinido */
  behavior?: string;
  /** Script Task simulada: atribuições "variavel = expressão", separadas por ponto e vírgula */
  assign?: string;
  /** Tarefa humana: variável que recebe true (aprovar) ou false (reprovar) */
  decision?: string;
  specialty?: Specialty;
  priority?: Priority;
  /** Esforço em minutos simulados */
  minutes: number;
  /** Duração ISO 8601 do temporizador */
  duration?: string;
}

export interface SequenceFlow {
  id: string;
  name: string;
  source: string;
  target: string;
  condition?: string;
}

export interface ProcessDef {
  id: string;
  name: string;
  nodes: Map<string, FlowNode>;
  flows: Map<string, SequenceFlow>;
  lanes: string[];
}

export type IssueCode =
  | 'no-start' | 'many-starts' | 'no-end' | 'unreachable' | 'dead-end' | 'no-exit' | 'start-incoming' | 'end-outgoing' | 'fanout'
  | 'condition-missing' | 'expression' | 'no-default' | 'condition-ignored' | 'timer' | 'behavior' | 'assign' | 'decision'
  | 'unsupported' | 'ignored' | 'script-ignored' | 'other-process' | 'broken-flow';

export interface Issue {
  level: 'error' | 'warning';
  code: IssueCode;
  /** Elemento do diagrama, para destacar */
  id?: string;
  /** Nome do elemento ou detalhe (texto exibido, nunca HTML) */
  detail?: string;
}

/** ISO 8601 (PnDTnHnMnS) em minutos; null quando inválida, zero ou maior que um ano */
export function parseDuration(text: string | undefined): number | null {
  const m = /^P(?:(\d{1,4})D)?(?:T(?:(\d{1,5})H)?(?:(\d{1,6})M)?(?:(\d{1,7})S)?)?$/.exec(text?.trim() ?? '');
  if (!m) return null;
  const [d, h, min, s] = m.slice(1).map((x) => Number(x ?? 0));
  const total = d * 1440 + h * 60 + min + s / 60;
  return total > 0 && total <= 365 * 1440 ? total : null;
}
