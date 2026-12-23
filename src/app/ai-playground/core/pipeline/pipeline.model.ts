import { L } from '../../../i18n/i18n';
import { ChatMessage, GenerateOptions } from '../runtime/runtime.protocol';
import { SparseVector, TfIdfModel } from '../vector';

/** Tipos de dado que circulam entre componentes (campos do estado do pipeline) */
export type DataType =
  | 'query'
  | 'system'
  | 'documents'
  | 'chunks'
  | 'tokens'
  | 'vectors'
  | 'store'
  | 'retrieved'
  | 'context'
  | 'prompt'
  | 'completion'
  | 'plan'
  | 'observations'
  | 'parsed'
  | 'validation'
  | 'metrics'
  | 'output';

/** Resultado de um componente que decide o caminho (cache, guardrails, validação) */
export type Outcome = 'ok' | 'hit' | 'miss' | 'pass' | 'blocked' | 'fail';

/** Condição da aresta: always = qualquer sucesso; error = o componente falhou (caminho de fallback) */
export type EdgeCondition = 'always' | 'hit' | 'miss' | 'pass' | 'blocked' | 'fail' | 'error';

export const EDGE_CONDITIONS: readonly EdgeCondition[] = ['always', 'hit', 'miss', 'pass', 'blocked', 'fail', 'error'];

export type ConfigValue = string | number | boolean;

export interface PipelineNode {
  id: string;
  type: string;
  x: number;
  y: number;
  config: Record<string, ConfigValue>;
}

export interface PipelineEdge {
  id: string;
  from: string;
  to: string;
  when: EdgeCondition;
}

export interface PipelineGraph {
  version: 1;
  name: string;
  nodes: PipelineNode[];
  edges: PipelineEdge[];
}

export interface PipelineDoc {
  id: string;
  title: string;
  text: string;
}

export interface PipelineChunk {
  id: string;
  docTitle: string;
  text: string;
  terms: string[];
}

export interface VectorStore {
  kind: 'lexical' | 'semantic';
  chunks: PipelineChunk[];
  sparse?: SparseVector[];
  dense?: number[][];
  model?: TfIdfModel;
  embedderId?: string;
}

export interface Retrieved {
  chunkId: string;
  docTitle: string;
  text: string;
  score: number;
}

export interface Completion {
  text: string;
  /** De onde veio o texto: inferência real, algoritmo extrativo, simulação educacional, ferramentas ou cache */
  source: 'local-model' | 'extractive' | 'simulated' | 'tools' | 'cache' | 'refusal';
}

/** Estado acumulado ao longo da execução; cada componente lê e escreve campos */
export interface PipelineState {
  query?: string;
  system?: string;
  documents?: PipelineDoc[];
  chunks?: PipelineChunk[];
  tokens?: number;
  vectors?: { kind: 'lexical' | 'semantic'; count: number; dims: number; sparse?: SparseVector[]; dense?: number[][]; model?: TfIdfModel; embedderId?: string };
  store?: VectorStore;
  retrieved?: Retrieved[];
  context?: string;
  prompt?: string;
  completion?: Completion;
  plan?: { tool: string; input: string }[];
  observations?: string[];
  parsed?: unknown;
  validation?: { ok: boolean; checks: { name: string; ok: boolean; detail: string }[] };
  metrics?: { steps: number; totalMs: number; slowest: string; tokens?: number; failures: number; retries: number };
  output?: string;
  cacheKey?: string;
  /** Avisos acumulados (fallback, simulação, bloqueios) */
  notes: string[];
}

/** Serviços reais injetados no executor (falsos nos testes) */
export interface PipelineServices {
  lang: 'pt' | 'en';
  countTokens(texts: string[]): Promise<number[]>;
  /** Modelo de linguagem local carregado (null = alternativa educacional) */
  llm: { modelId: string; generate(messages: ChatMessage[], options: GenerateOptions): Promise<{ text: string }> } | null;
  embedder: { modelId: string; embed(texts: string[]): Promise<number[][]> } | null;
  cache: { get(key: string): string | undefined; set(key: string, value: string): void };
}

export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'boolean';

export interface ConfigField {
  key: string;
  label: L;
  type: FieldType;
  default: ConfigValue;
  min?: number;
  max?: number;
  maxLength?: number;
  options?: { value: string; label: L }[];
}

export interface StepRecordLite {
  nodeId: string;
  type: string;
  ms: number;
  status: StepStatus;
  attempts: number;
}

export interface RunInput {
  state: PipelineState;
  config: Record<string, ConfigValue>;
  services: PipelineServices;
  records: readonly StepRecordLite[];
  /** Chegou por uma aresta de erro (fallback) */
  viaFallback: boolean;
}

export interface RunOutput {
  patch: Partial<PipelineState>;
  outcome?: Outcome;
  summary: string;
}

export type ComponentCategory = 'input' | 'data' | 'retrieval' | 'generation' | 'agents' | 'quality' | 'operations' | 'output';

/** Definição de um tipo de componente (registro extensível: registerComponent) */
export interface ComponentDef {
  type: string;
  name: L;
  description: L;
  category: ComponentCategory;
  /** Dados exigidos (all) ou aceitos (any) na entrada */
  inputs: DataType[];
  inputMode: 'all' | 'any';
  outputs: DataType[];
  /** Dados opcionais que o componente também lê (conexões que só trazem estes tipos são válidas) */
  uses?: DataType[];
  /** Repassa o que recebe (cache, guardrails, observabilidade): não muda os tipos disponíveis */
  passThrough?: boolean;
  /** Resultados de sucesso que pode emitir, além de ok */
  outcomes: Outcome[];
  /** real = algoritmo de verdade; model = inferência real quando há modelo carregado (senão alternativa educacional) */
  kind: 'real' | 'model' | 'educational';
  canFail: boolean;
  config: ConfigField[];
  run(input: RunInput): Promise<RunOutput>;
}

export type StepStatus = 'ok' | 'skipped' | 'failed' | 'fallback';
