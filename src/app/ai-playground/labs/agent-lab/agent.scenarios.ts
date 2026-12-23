import { L } from '../../../i18n/i18n';
import { l } from '../../shared/ai-text';
import { AgentLang, DataQuery, DocumentAnalysis, SearchHit, TABLES, ToolId, describeQuery } from './agent.tools';

export type ToolCall =
  | { tool: 'search'; query: string }
  | { tool: 'calculator'; expression: string }
  | { tool: 'document'; id: string }
  | { tool: 'data'; query: DataQuery };

export type Memory = Record<string, unknown>;
type Rows = Record<string, string | number>[];

export interface PlanStep {
  id: string;
  tool: ToolId;
  purpose: L;
  input: (memory: Memory, lang: AgentLang) => ToolCall;
  /** Avaliação da observação: o resultado atende ao objetivo do passo? */
  check: (result: unknown) => boolean;
  summarize: (result: unknown, lang: AgentLang) => string;
}

export interface Scenario {
  id: 'documents' | 'incident' | 'research' | 'planning' | 'custom';
  name: L;
  goal: L;
  /** Regra de planejamento: termos (normalizados, sem acento) que ativam o plano */
  keywords: string[];
  steps: PlanStep[];
  /** Condição de conclusão: todos os passos (padrão), o primeiro sucesso ou melhor esforço */
  completion?: 'all' | 'first' | 'best-effort';
  conclude: (memory: Memory, lang: AgentLang) => string;
}

export const display = (call: ToolCall): string =>
  call.tool === 'search'
    ? `search("${call.query}")`
    : call.tool === 'calculator'
      ? `calculator("${call.expression}")`
      : call.tool === 'document'
        ? `analyze_document("${call.id}")`
        : `query_data("${describeQuery(call.query)}")`;

const money = (n: number, lang: AgentLang) => `R$ ${n.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (n: number, lang: AgentLang) => `${n.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US')}%`;
const tr = (lang: AgentLang, pt: string, en: string) => (lang === 'pt' ? pt : en);
const hits = (r: unknown) => r as SearchHit[];
const rows = (r: unknown) => r as Rows;
const nonEmpty = (r: unknown) => Array.isArray(r) && r.length > 0;
const isNumber = (r: unknown) => typeof r === 'number' && Number.isFinite(r);
const searchSummary = (r: unknown, lang: AgentLang) => hits(r).map((h) => `${h.title} (${(h.score * 100).toFixed(0)}%)`).join('; ') || tr(lang, 'nenhum resultado', 'no results');
const rowsSummary = (r: unknown) => rows(r).map((x) => Object.values(x).join(' · ')).slice(0, 4).join(' | ');

/** Seleção por prioridade até a capacidade (regra do guia de planejamento, com 10% de folga) */
export function selectTasks(capacity: number): { ids: string[]; points: number } {
  const limit = Math.floor(capacity * 0.9);
  const pending = TABLES['tasks'].filter((t) => t['status'] === 'pending').sort((a, b) => Number(a['priority']) - Number(b['priority']) || String(a['id']).localeCompare(String(b['id'])));
  const ids: string[] = [];
  let points = 0;
  for (const t of pending) {
    if (points + Number(t['points']) > limit) continue;
    ids.push(String(t['id']));
    points += Number(t['points']);
  }
  return { ids, points };
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'documents',
    name: l('Análise de documentos', 'Document analysis'),
    goal: l('Analisar o contrato CT-001 e calcular o valor anual com reajuste', 'Analyze contract CT-001 and compute the yearly amount with the adjustment'),
    keywords: ['contrato', 'contract', 'documento', 'document'],
    steps: [
      { id: 'read', tool: 'document', purpose: l('Ler o contrato e extrair valores', 'Read the contract and extract amounts'), input: () => ({ tool: 'document', id: 'contrato-001' }), check: (r) => (r as DocumentAnalysis).amounts.length > 0, summarize: (r, lang) => { const a = r as DocumentAnalysis; return tr(lang, `${a.words} palavras, ${a.sentences} frases; valores: ${a.amounts.join(', ')}; percentuais: ${a.percentages.join(', ')}; termos: ${a.keyTerms.join(', ')}`, `${a.words} words, ${a.sentences} sentences; amounts: ${a.amounts.join(', ')}; percentages: ${a.percentages.join(', ')}; terms: ${a.keyTerms.join(', ')}`); } },
      { id: 'annual', tool: 'calculator', purpose: l('Calcular o valor anual', 'Compute the yearly amount'), input: (m) => ({ tool: 'calculator', expression: `${(m['read'] as DocumentAnalysis).amounts[0]} * 12` }), check: isNumber, summarize: (r) => String(r) },
      { id: 'adjusted', tool: 'calculator', purpose: l('Aplicar o reajuste do ano seguinte', 'Apply next year’s adjustment'), input: (m) => ({ tool: 'calculator', expression: `${m['annual']} * (1 + ${(m['read'] as DocumentAnalysis).percentages[0]} / 100)` }), check: isNumber, summarize: (r) => String(r) },
    ],
    conclude: (m, lang) => {
      const a = m['read'] as DocumentAnalysis;
      return tr(lang, `O contrato CT-001 prevê ${money(a.amounts[0], lang)} por mês, ou seja, ${money(m['annual'] as number, lang)} por ano. Com o reajuste de ${pct(a.percentages[0], lang)} da cláusula 5, o ano seguinte custará ${money(m['adjusted'] as number, lang)}.`, `Contract CT-001 sets ${money(a.amounts[0], lang)} per month, i.e. ${money(m['annual'] as number, lang)} per year. With clause 5’s ${pct(a.percentages[0], lang)} adjustment, the next year will cost ${money(m['adjusted'] as number, lang)}.`);
    },
  },
  {
    id: 'incident',
    name: l('Investigação de incidente', 'Incident investigation'),
    goal: l('Investigar o incidente de erros 500 no serviço de pagamentos', 'Investigate the incident of 500 errors in the payments service'),
    keywords: ['incidente', 'incident', 'erro', 'erros', 'error', 'errors', 'falha', 'failure'],
    steps: [
      { id: 'causes', tool: 'data', purpose: l('Agrupar incidentes do serviço por causa', 'Group the service’s incidents by cause'), input: () => ({ tool: 'data', query: { table: 'incidents', where: { service: 'payments' }, groupBy: 'cause' } }), check: nonEmpty, summarize: rowsSummary },
      { id: 'runbook', tool: 'search', purpose: l('Buscar o runbook da causa principal', 'Look up the runbook for the main cause'), input: (m) => ({ tool: 'search', query: String(rows(m['causes'])[0]['cause']).replace(/-/g, ' ') }), check: nonEmpty, summarize: searchSummary },
      { id: 'deploys', tool: 'data', purpose: l('Verificar deploys recentes do serviço', 'Check the service’s recent deployments'), input: () => ({ tool: 'data', query: { table: 'deploys', where: { service: 'payments' } } }), check: nonEmpty, summarize: rowsSummary },
    ],
    conclude: (m, lang) => {
      const top = rows(m['causes'])[0];
      const total = rows(m['causes']).reduce((s, r) => s + Number(r['count']), 0);
      const deploy = rows(m['deploys']).at(-1)!;
      const book = hits(m['runbook'])[0];
      return tr(lang, `Causa provável: ${top['cause']} (${top['count']} de ${total} incidentes do serviço). O último deploy foi ${deploy['version']} em ${deploy['day']}, compatível com vazamento de conexões. Referência: “${book.title}” — rollback da versão ou aumento temporário do pool.`, `Probable cause: ${top['cause']} (${top['count']} of the service’s ${total} incidents). The last deployment was ${deploy['version']} on ${deploy['day']}, consistent with a connection leak. Reference: “${book.title}” — roll back the version or temporarily increase the pool.`);
    },
  },
  {
    id: 'research',
    name: l('Pesquisa e consolidação', 'Research and consolidation'),
    goal: l('Pesquisar Kafka e RabbitMQ e consolidar uma recomendação de mensageria', 'Research Kafka and RabbitMQ and consolidate a messaging recommendation'),
    keywords: ['pesquisar', 'pesquisa', 'research', 'comparar', 'compare', 'consolidar', 'consolidate'],
    steps: [
      { id: 'kafka', tool: 'search', purpose: l('Pesquisar Kafka', 'Research Kafka'), input: () => ({ tool: 'search', query: 'kafka' }), check: nonEmpty, summarize: searchSummary },
      { id: 'rabbit', tool: 'search', purpose: l('Pesquisar RabbitMQ', 'Research RabbitMQ'), input: () => ({ tool: 'search', query: 'rabbitmq' }), check: nonEmpty, summarize: searchSummary },
      { id: 'bench', tool: 'data', purpose: l('Consultar o benchmark interno (fictício)', 'Query the internal (fictional) benchmark'), input: () => ({ tool: 'data', query: { table: 'benchmarks' } }), check: (r) => nonEmpty(r) && rows(r).length === 2, summarize: rowsSummary },
      { id: 'ratio', tool: 'calculator', purpose: l('Calcular a razão de vazão', 'Compute the throughput ratio'), input: (m) => ({ tool: 'calculator', expression: `${rows(m['bench'])[0]['throughput']} / ${rows(m['bench'])[1]['throughput']}` }), check: isNumber, summarize: (r) => `${r}×` },
    ],
    conclude: (m, lang) => {
      const [k, r] = rows(m['bench']);
      return tr(lang, `Kafka teve vazão ${m['ratio']}× maior (${k['throughput']} × ${r['throughput']} msg/s) e retenção com reprocessamento; RabbitMQ teve latência menor (${r['latencyMs']} ms × ${k['latencyMs']} ms) e roteamento flexível. Recomendação por regra: Kafka para streaming de eventos de alto volume; RabbitMQ para filas de tarefas.`, `Kafka had ${m['ratio']}× higher throughput (${k['throughput']} vs ${r['throughput']} msg/s) and retention with replay; RabbitMQ had lower latency (${r['latencyMs']} ms vs ${k['latencyMs']} ms) and flexible routing. Rule-based recommendation: Kafka for high-volume event streaming; RabbitMQ for task queues.`);
    },
  },
  {
    id: 'planning',
    name: l('Planejamento de tarefas', 'Task planning'),
    goal: l('Planejar a sprint com as tarefas pendentes dentro da capacidade da equipe', 'Plan the sprint with the pending tasks within the team’s capacity'),
    keywords: ['planejar', 'planejamento', 'plan', 'planning', 'sprint', 'tarefas', 'tasks'],
    steps: [
      { id: 'pending', tool: 'data', purpose: l('Listar tarefas pendentes', 'List pending tasks'), input: () => ({ tool: 'data', query: { table: 'tasks', where: { status: 'pending' } } }), check: nonEmpty, summarize: (r, lang) => tr(lang, `${rows(r).length} tarefas pendentes`, `${rows(r).length} pending tasks`) },
      { id: 'capacity', tool: 'data', purpose: l('Somar a capacidade da equipe', 'Sum the team’s capacity'), input: () => ({ tool: 'data', query: { table: 'team', sum: 'points' } }), check: nonEmpty, summarize: rowsSummary },
      { id: 'demand', tool: 'calculator', purpose: l('Somar os pontos pendentes', 'Sum the pending points'), input: (m) => ({ tool: 'calculator', expression: rows(m['pending']).map((t) => t['points']).join(' + ') }), check: isNumber, summarize: (r) => String(r) },
      { id: 'guide', tool: 'search', purpose: l('Consultar o guia de planejamento', 'Look up the planning guide'), input: (_, lang) => ({ tool: 'search', query: lang === 'pt' ? 'planejamento sprint capacidade' : 'sprint planning capacity' }), check: nonEmpty, summarize: searchSummary },
    ],
    conclude: (m, lang) => {
      const capacity = Number(rows(m['capacity'])[0]['points']);
      const sel = selectTasks(capacity);
      return tr(lang, `Demanda de ${m['demand']} pontos para capacidade de ${capacity}. Pela regra do guia (prioridade, 10% de folga), a sprint inclui ${sel.ids.join(', ')} (${sel.points} pontos); as demais tarefas voltam para o backlog.`, `Demand of ${m['demand']} points for a capacity of ${capacity}. Following the guide’s rule (priority, 10% slack), the sprint includes ${sel.ids.join(', ')} (${sel.points} points); the other tasks go back to the backlog.`);
    },
  },
];
