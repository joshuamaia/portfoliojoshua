import { L } from '../i18n/i18n';

/** Identificador da ferramenta; também é o segmento da rota (/professional-tools/<id>) */
export type ToolId =
  | 'json-studio'
  | 'regex-studio'
  | 'cron-studio'
  | 'data-converter'
  | 'diff-merge'
  | 'test-data-factory'
  | 'sql-studio'
  | 'jwt-security'
  | 'api-contract'
  | 'data-privacy'
  | 'document-studio'
  | 'career-salary';

/** Categorias do hub; uma ferramenta pode estar em mais de uma */
export type ToolCategory = 'development' | 'data' | 'security' | 'api' | 'productivity' | 'career';

/**
 * Tipo de processamento declarado na documentação de cada ferramenta (seção 15 da especificação):
 * syntax = validação sintática; semantic = validação semântica (regras do formato); heuristic = análise
 * heurística (pode errar); crypto = verificação criptográfica; simulation = simulação local;
 * processing = processamento efetivo dos dados; estimate = estimativa financeira.
 */
export type ProcessingKind = 'syntax' | 'semantic' | 'heuristic' | 'crypto' | 'simulation' | 'processing' | 'estimate';

/** Metadados da ferramenta, registrados em tools.catalog.ts (card do hub, cabeçalho, SEO e prerender) */
export interface ToolInfo {
  id: ToolId;
  categories: ToolCategory[];
  name: L;
  description: L;
  /** Principais funcionalidades (lista do card) */
  features: L[];
  /** Palavras extras para a pesquisa do hub */
  keywords: string[];
}

/** Documentação de uso exibida em cada ferramenta */
export interface ToolDoc {
  objective: L;
  usage: L[];
  formats: L[];
  examples: L[];
  /** O que cada parte da ferramenta faz de fato, por tipo de processamento */
  processing: { kind: ProcessingKind; text: L }[];
  algorithms: { name: L; text: L }[];
  limitations: L[];
  security: L[];
  privacy: L[];
}
