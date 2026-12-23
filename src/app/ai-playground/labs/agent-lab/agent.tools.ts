import { L } from '../../../i18n/i18n';
import { evaluate } from '../../../engineering-playground/labs/workflow-lab/expression';
import { sentences, terms } from '../../core/text';
import { cosine, fitTfIdf, vectorize } from '../../core/vector';
import { l } from '../../shared/ai-text';

/** Ferramentas do agente: código real executado sobre dados fictícios em memória (nenhuma chamada externa) */
export type ToolId = 'search' | 'calculator' | 'document' | 'data';
export type AgentLang = 'pt' | 'en';

export const TOOLS: { id: ToolId; name: L; description: L }[] = [
  { id: 'search', name: l('busca', 'search'), description: l('Busca TF-IDF na base de conhecimento fictícia.', 'TF-IDF search in the fictional knowledge base.') },
  { id: 'calculator', name: l('calculadora', 'calculator'), description: l('Avalia expressões aritméticas com um parser seguro (sem eval).', 'Evaluates arithmetic expressions with a safe parser (no eval).') },
  { id: 'document', name: l('análise de documento', 'document analysis'), description: l('Conta palavras e frases, extrai valores, percentuais e termos-chave.', 'Counts words and sentences, extracts amounts, percentages and key terms.') },
  { id: 'data', name: l('consulta de dados', 'data query'), description: l('Filtra, agrupa e soma tabelas em memória.', 'Filters, groups and sums in-memory tables.') },
];

// ---------- base de conhecimento (fictícia) ----------
export const ARTICLES: { id: string; title: L; text: L }[] = [
  { id: 'kb-pool', title: l('Runbook: pool de conexões esgotado', 'Runbook: connection pool exhausted'), text: l('Erros 500 com timeout de conexão indicam pool de conexões esgotado. Verifique o tamanho do pool, consultas lentas e vazamento de conexões após deploy. Ação imediata: rollback da versão ou aumento temporário do pool.', '500 errors with connection timeouts indicate an exhausted connection pool. Check the pool size, slow queries and connection leaks after a deployment. Immediate action: roll back the version or temporarily increase the pool.') },
  { id: 'kb-gateway', title: l('Runbook: timeout no gateway de cartão', 'Runbook: card gateway timeout'), text: l('Timeouts no gateway de cartão externo geram erros 502 e 504. Ative o circuit breaker e a fila de reprocessamento.', 'Timeouts in the external card gateway cause 502 and 504 errors. Enable the circuit breaker and the retry queue.') },
  { id: 'kb-kafka', title: l('Kafka: visão geral', 'Kafka: overview'), text: l('Kafka é um log distribuído particionado, com alta vazão, retenção configurável e reprocessamento de eventos. Indicado para streaming e event sourcing; exige mais operação.', 'Kafka is a partitioned distributed log, with high throughput, configurable retention and event replay. Suited to streaming and event sourcing; requires more operations work.') },
  { id: 'kb-rabbit', title: l('RabbitMQ: visão geral', 'RabbitMQ: overview'), text: l('RabbitMQ é um broker de mensagens com filas, roteamento flexível por exchanges e confirmação por mensagem. Indicado para filas de tarefas e integração; vazão menor que a do Kafka.', 'RabbitMQ is a message broker with queues, flexible exchange routing and per-message acknowledgment. Suited to task queues and integration; lower throughput than Kafka.') },
  { id: 'kb-sprint', title: l('Guia de planejamento de sprint', 'Sprint planning guide'), text: l('Selecione tarefas por prioridade até atingir a capacidade da equipe em pontos. Deixe 10% da capacidade livre para imprevistos.', 'Select tasks by priority until the team capacity in points is reached. Keep 10% of the capacity free for the unexpected.') },
];

export interface SearchHit {
  id: string;
  title: string;
  score: number;
}

// #region snippet:tool-search
export function search(query: string, lang: AgentLang, k = 2): SearchHit[] {
  const docs = ARTICLES.map((a) => terms(`${a.title[lang]} ${a.text[lang]}`));
  const model = fitTfIdf(docs);
  const q = vectorize(model, terms(query));
  return ARTICLES.map((a, i) => ({ id: a.id, title: a.title[lang], score: cosine(q, vectorize(model, docs[i])) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
// #endregion

export function calculate(expression: string): number {
  const value = evaluate(expression, {});
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error('not-a-number');
  return Math.round(value * 100) / 100;
}

// ---------- documentos (fictícios) ----------
export const DOCUMENTS: Record<string, L> = {
  'contrato-001': l(
    'Contrato CT-001 (fictício) de prestação de serviços de suporte entre Nimbus Systems e Cliente Exemplo. Cláusula 3: o valor mensal é de R$ 12.500. Cláusula 5: o valor será reajustado em 4,5% a cada 12 meses. Cláusula 8: a rescisão antecipada exige aviso de 60 dias.',
    'Contract CT-001 (fictional) for support services between Nimbus Systems and Sample Client. Clause 3: the monthly fee is R$ 12,500. Clause 5: the fee will be adjusted by 4.5% every 12 months. Clause 8: early termination requires 60 days’ notice.',
  ),
};

export interface DocumentAnalysis {
  words: number;
  sentences: number;
  amounts: number[];
  percentages: number[];
  keyTerms: string[];
}

// #region snippet:tool-document
export function analyzeDocument(id: string, lang: AgentLang): DocumentAnalysis {
  const doc = DOCUMENTS[id];
  if (!doc) throw new Error('document-not-found');
  const text = doc[lang];
  const num = (s: string) => Number(lang === 'pt' ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''));
  const amounts = [...text.matchAll(/R\$\s?([\d.,]+\d)/g)].map((m) => num(m[1]));
  const percentages = [...text.matchAll(/([\d.,]+)\s?%/g)].map((m) => num(m[1]));
  const freq = new Map<string, number>();
  for (const t of terms(text)) if (!/\d/.test(t)) freq.set(t, (freq.get(t) ?? 0) + 1);
  const keyTerms = [...freq].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5).map(([t]) => t);
  return { words: text.split(/\s+/).length, sentences: sentences(text).length, amounts, percentages, keyTerms };
}
// #endregion

// ---------- tabelas (fictícias) ----------
type Row = Record<string, string | number>;
export const TABLES: Record<string, Row[]> = {
  incidents: [
    ...Array.from({ length: 7 }, (_, i) => ({ id: `INC-${101 + i}`, service: 'payments', cause: 'db-pool-exhausted', status: 500 })),
    { id: 'INC-108', service: 'payments', cause: 'card-gateway-timeout', status: 504 },
    { id: 'INC-109', service: 'payments', cause: 'card-gateway-timeout', status: 504 },
    { id: 'INC-110', service: 'orders', cause: 'db-pool-exhausted', status: 500 },
    { id: 'INC-111', service: 'catalog', cause: 'cache-miss-storm', status: 503 },
  ],
  deploys: [
    { service: 'payments', version: 'v2.13', day: '2026-12-14' },
    { service: 'payments', version: 'v2.14', day: '2026-12-18' },
    { service: 'orders', version: 'v5.2', day: '2026-12-17' },
  ],
  benchmarks: [
    { broker: 'kafka', throughput: 820000, latencyMs: 18 },
    { broker: 'rabbitmq', throughput: 46000, latencyMs: 4 },
  ],
  tasks: [
    { id: 'T-1', title: 'API de pagamentos PIX', status: 'pending', priority: 1, points: 13 },
    { id: 'T-2', title: 'Correção do pool de conexões', status: 'pending', priority: 1, points: 5 },
    { id: 'T-3', title: 'Painel de métricas', status: 'pending', priority: 2, points: 8 },
    { id: 'T-4', title: 'Testes de contrato', status: 'pending', priority: 2, points: 5 },
    { id: 'T-5', title: 'Migração de logs', status: 'pending', priority: 3, points: 8 },
    { id: 'T-6', title: 'Revisão de acessos', status: 'pending', priority: 3, points: 8 },
    { id: 'T-7', title: 'Atualizar dependências', status: 'done', priority: 2, points: 3 },
  ],
  team: [
    { member: 'Dev A', points: 10 },
    { member: 'Dev B', points: 10 },
    { member: 'Dev C', points: 8 },
    { member: 'Dev D', points: 6 },
  ],
};

export interface DataQuery {
  table: string;
  where?: Record<string, string | number>;
  groupBy?: string;
  sum?: string;
}

// #region snippet:tool-data
/** Consulta em memória: filtro por igualdade, agrupamento com contagem ou soma de uma coluna */
export function queryData(q: DataQuery): Row[] {
  const table = TABLES[q.table];
  if (!table) throw new Error('table-not-found');
  const rows = table.filter((r) => Object.entries(q.where ?? {}).every(([k, v]) => r[k] === v));
  if (q.groupBy) {
    const groups = new Map<string | number, number>();
    for (const r of rows) groups.set(r[q.groupBy], (groups.get(r[q.groupBy]) ?? 0) + (q.sum ? Number(r[q.sum]) : 1));
    return [...groups].map(([key, value]) => ({ [q.groupBy!]: key, [q.sum ?? 'count']: value })).sort((a, b) => Number(b[q.sum ?? 'count']) - Number(a[q.sum ?? 'count']));
  }
  if (q.sum) return [{ [q.sum]: rows.reduce((s, r) => s + Number(r[q.sum!]), 0) }];
  return rows;
}
// #endregion

export function describeQuery(q: DataQuery): string {
  const where = Object.entries(q.where ?? {}).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(' AND ');
  const select = q.groupBy ? `${q.groupBy}, ${q.sum ? `SUM(${q.sum})` : 'COUNT(*)'}` : q.sum ? `SUM(${q.sum})` : '*';
  return `SELECT ${select} FROM ${q.table}${where ? ` WHERE ${where}` : ''}${q.groupBy ? ` GROUP BY ${q.groupBy}` : ''}`;
}
