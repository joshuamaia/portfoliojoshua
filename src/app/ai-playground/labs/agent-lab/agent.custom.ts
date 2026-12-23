import { L } from '../../../i18n/i18n';
import { checkGuardrails } from '../../core/guardrails';
import { l } from '../../shared/ai-text';
import { Memory, PlanStep, Scenario, ToolCall } from './agent.scenarios';
import { AgentLang, DOCUMENTS, DataQuery, DocumentAnalysis, SearchHit, ToolId, describeQuery } from './agent.tools';

/** Condição de conclusão de um cenário personalizado */
export type Completion = 'all' | 'first' | 'best-effort';

export const COMPLETIONS: Completion[] = ['all', 'first', 'best-effort'];

export interface CustomStep {
  tool: ToolId;
  /** busca: consulta · calculadora: expressão (aceita {n} = resultado numérico do passo n) · documento: id · dados: id de consulta pronta */
  input: string;
}

export const CUSTOM_LIMITS = { steps: 6, input: 120 } as const;

/** Consultas de dados permitidas (o plano escolhe por id; nunca monta consulta livre) */
export const DATA_PRESETS: { id: string; name: L; query: DataQuery }[] = [
  { id: 'incidents-by-cause', name: l('Incidentes por causa', 'Incidents by cause'), query: { table: 'incidents', groupBy: 'cause' } },
  { id: 'incidents-by-service', name: l('Incidentes por serviço', 'Incidents by service'), query: { table: 'incidents', groupBy: 'service' } },
  { id: 'pending-points', name: l('Pontos de tarefas pendentes', 'Pending task points'), query: { table: 'tasks', where: { status: 'pending' }, sum: 'points' } },
  { id: 'team-capacity', name: l('Capacidade da equipe', 'Team capacity'), query: { table: 'team', sum: 'points' } },
];

const TOOL_IDS: ToolId[] = ['search', 'calculator', 'document', 'data'];
const EXPRESSION = /^[0-9+\-*/().,\s{}]+$/;

// #region snippet:validate-plan
/**
 * Validação de um plano (manual ou vindo de um LLM) ANTES de executar:
 * lista de permissões de ferramentas, limites de tamanho, ids conhecidos,
 * expressões só com dígitos/operadores e referências {n} apenas a passos anteriores.
 */
export function validatePlan(raw: unknown): { steps: CustomStep[]; errors: L[] } {
  const errors: L[] = [];
  if (!Array.isArray(raw)) return { steps: [], errors: [l('O plano precisa ser uma lista de passos.', 'The plan must be a list of steps.')] };
  if (!raw.length) errors.push(l('O plano está vazio.', 'The plan is empty.'));
  if (raw.length > CUSTOM_LIMITS.steps) errors.push(l(`No máximo ${CUSTOM_LIMITS.steps} passos.`, `At most ${CUSTOM_LIMITS.steps} steps.`));
  const steps: CustomStep[] = [];
  raw.slice(0, CUSTOM_LIMITS.steps).forEach((item, i) => {
    const n = i + 1;
    const tool = typeof item === 'object' && item !== null ? (item as Record<string, unknown>)['tool'] : undefined;
    const input = typeof item === 'object' && item !== null ? (item as Record<string, unknown>)['input'] : undefined;
    if (typeof tool !== 'string' || !TOOL_IDS.includes(tool as ToolId)) {
      errors.push(l(`Passo ${n}: ferramenta “${String(tool)}” não está na lista permitida.`, `Step ${n}: tool “${String(tool)}” is not in the allowlist.`));
      return;
    }
    if (typeof input !== 'string' || !input.trim()) {
      errors.push(l(`Passo ${n}: entrada vazia ou inválida.`, `Step ${n}: empty or invalid input.`));
      return;
    }
    const value = input.trim();
    if (value.length > CUSTOM_LIMITS.input) errors.push(l(`Passo ${n}: entrada maior que ${CUSTOM_LIMITS.input} caracteres.`, `Step ${n}: input longer than ${CUSTOM_LIMITS.input} characters.`));
    else if (tool === 'calculator' && !EXPRESSION.test(value)) errors.push(l(`Passo ${n}: a expressão só pode ter números, operadores, parênteses e {n}.`, `Step ${n}: the expression may only contain numbers, operators, parentheses and {n}.`));
    else if (tool === 'calculator' && [...value.matchAll(/\{(\d+)\}/g)].some((m) => +m[1] < 1 || +m[1] >= n)) errors.push(l(`Passo ${n}: {n} só pode citar passos anteriores.`, `Step ${n}: {n} may only reference earlier steps.`));
    else if (tool === 'document' && !Object.hasOwn(DOCUMENTS, value)) errors.push(l(`Passo ${n}: documento “${value}” não existe.`, `Step ${n}: document “${value}” does not exist.`));
    else if (tool === 'data' && !DATA_PRESETS.some((p) => p.id === value)) errors.push(l(`Passo ${n}: consulta “${value}” não está entre as permitidas.`, `Step ${n}: query “${value}” is not among the allowed ones.`));
    else if (tool === 'search' && checkGuardrails(value, CUSTOM_LIMITS.input).blocked.length) errors.push(l(`Passo ${n}: a consulta foi bloqueada pelos guardrails.`, `Step ${n}: the query was blocked by the guardrails.`));
    else steps.push({ tool: tool as ToolId, input: value });
  });
  return { steps: errors.length ? [] : steps, errors };
}
// #endregion

// #region snippet:llm-plan
/** Extrai o primeiro bloco JSON da resposta do LLM com JSON.parse (nunca eval) e valida o plano */
export function parseLlmPlan(text: string): { steps: CustomStep[]; errors: L[] } {
  const start = text.indexOf('[');
  const objStart = text.indexOf('{');
  const from = start >= 0 && (objStart < 0 || start < objStart) ? start : objStart;
  const end = Math.max(text.lastIndexOf(']'), text.lastIndexOf('}'));
  if (from < 0 || end <= from) return { steps: [], errors: [l('A resposta do modelo não contém JSON.', 'The model reply contains no JSON.')] };
  let data: unknown;
  try {
    data = JSON.parse(text.slice(from, end + 1));
  } catch {
    return { steps: [], errors: [l('O JSON gerado pelo modelo é inválido.', 'The JSON generated by the model is invalid.')] };
  }
  const steps = typeof data === 'object' && data !== null && !Array.isArray(data) ? (data as Record<string, unknown>)['steps'] : data;
  return validatePlan(steps);
}
// #endregion

/**
 * Prompt de planejamento: sempre em inglês (os modelos pequenos do catálogo seguem melhor instruções em inglês)
 * e com um exemplo de saída (few-shot); o objetivo vai como veio.
 */
export function planPrompt(goal: string): string {
  const docs = Object.keys(DOCUMENTS).join(', ');
  const data = DATA_PRESETS.map((p) => p.id).join(', ');
  return [
    'You are a planner. Use ONLY these tools:',
    '- search: input = a short search query',
    '- calculator: input = an arithmetic expression; {1} means the numeric result of step 1',
    `- document: input = one of: ${docs}`,
    `- data: input = one of: ${data}`,
    `Reply with JSON only, at most ${CUSTOM_LIMITS.steps} steps.`,
    'Example goal: find the pool runbook and double 21',
    'Example reply: {"steps":[{"tool":"search","input":"connection pool"},{"tool":"calculator","input":"21 * 2"}]}',
    `Goal: ${goal}`,
    'Reply:',
  ].join('\n');
}

/** Primeiro valor numérico de um resultado (número, linha de tabela ou análise de documento) */
export function numericOf(result: unknown): number | null {
  if (typeof result === 'number' && Number.isFinite(result)) return result;
  if (Array.isArray(result) && result.length) {
    const first = result[0] as Record<string, unknown>;
    const v = Object.values(first).find((x) => typeof x === 'number');
    if (typeof v === 'number') return v;
    if (typeof first['score'] === 'number') return first['score'];
  }
  if (result && typeof result === 'object' && 'amounts' in result) {
    const a = (result as DocumentAnalysis).amounts;
    if (a.length) return a[0];
  }
  return null;
}

const toCall = (s: CustomStep, memory: Memory): ToolCall => {
  switch (s.tool) {
    case 'search':
      return { tool: 'search', query: s.input };
    case 'document':
      return { tool: 'document', id: s.input };
    case 'data':
      return { tool: 'data', query: DATA_PRESETS.find((p) => p.id === s.input)!.query };
    case 'calculator':
      // Referência ausente ou não numérica vira um token inválido: o parser falha e o passo conta como falha
      return { tool: 'calculator', expression: s.input.replace(/\{(\d+)\}/g, (_, n: string) => String(numericOf(memory[`s${n}`]) ?? '?')) };
  }
};

const check = (tool: ToolId, r: unknown): boolean =>
  tool === 'calculator' ? typeof r === 'number' && Number.isFinite(r) : tool === 'document' ? !!r && (r as DocumentAnalysis).words > 0 : Array.isArray(r) && r.length > 0;

const summarize = (tool: ToolId, r: unknown, lang: AgentLang): string => {
  if (tool === 'calculator') return String(r);
  if (tool === 'document') {
    const d = r as DocumentAnalysis;
    return lang === 'pt' ? `${d.words} palavras, valores: ${d.amounts.join(', ') || '—'}` : `${d.words} words, amounts: ${d.amounts.join(', ') || '—'}`;
  }
  if (tool === 'search') return (r as SearchHit[]).map((h) => `${h.title} (${(h.score * 100).toFixed(0)}%)`).join('; ') || (lang === 'pt' ? 'nenhum resultado' : 'no results');
  return (r as Record<string, unknown>[]).slice(0, 4).map((x) => Object.values(x).join(' · ')).join(' | ');
};

// #region snippet:custom-scenario
/** Converte passos validados num cenário que a mesma máquina de estados executa */
export function buildCustomScenario(goal: string, steps: readonly CustomStep[], completion: Completion): Scenario {
  const plan: PlanStep[] = steps.map((s, i) => ({
    id: `s${i + 1}`,
    tool: s.tool,
    purpose: l(`${s.tool}: ${s.tool === 'data' ? describeQuery(DATA_PRESETS.find((p) => p.id === s.input)!.query) : s.input}`, `${s.tool}: ${s.tool === 'data' ? describeQuery(DATA_PRESETS.find((p) => p.id === s.input)!.query) : s.input}`),
    input: (memory) => toCall(s, memory),
    check: (r) => check(s.tool, r),
    summarize: (r, lang) => summarize(s.tool, r, lang),
  }));
  return {
    id: 'custom',
    name: l('Cenário personalizado', 'Custom scenario'),
    goal: l(goal, goal),
    keywords: [],
    steps: plan,
    completion,
    conclude: (memory, lang) => {
      const done = plan.filter((p) => p.id in memory).map((p) => `${p.id.slice(1)}. ${p.summarize(memory[p.id], lang)}`);
      const failed = plan.length - done.length;
      const head = lang === 'pt' ? `Resultados obtidos (${done.length}/${plan.length} passos)` : `Results obtained (${done.length}/${plan.length} steps)`;
      const tail = failed ? (lang === 'pt' ? ` · ${failed} passo(s) sem resultado.` : ` · ${failed} step(s) without result.`) : '';
      return `${head}: ${done.join(' — ')}${tail}`;
    },
  };
}
// #endregion
