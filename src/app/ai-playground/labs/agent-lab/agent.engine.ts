import { L } from '../../../i18n/i18n';
import { stripAccents, words } from '../../core/text';
import { l } from '../../shared/ai-text';
import { Memory, PlanStep, SCENARIOS, Scenario, ToolCall, display } from './agent.scenarios';
import { AgentLang, ToolId, analyzeDocument, calculate, queryData, search } from './agent.tools';

export type AgentState = 'goal' | 'planning' | 'select' | 'execute' | 'observe' | 'evaluate' | 'done' | 'failed';

export const CYCLE: AgentState[] = ['goal', 'planning', 'select', 'execute', 'observe', 'evaluate', 'done'];

export interface AgentConfig {
  /** Probabilidade de falha simulada por chamada (0–0.6) */
  failureRate: number;
  retries: number;
  maxIterations: number;
  /** Ferramenta simulada como indisponível (sempre falha) */
  unavailable: ToolId | null;
}

export const LIMITS = { maxGoal: 200, maxRetries: 3, minIterations: 3, maxIterations: 20, maxFailureRate: 0.6 } as const;

export type StepStatus = 'pending' | 'running' | 'done' | 'failed';

export interface LogEntry {
  n: number;
  state: AgentState;
  text: L;
  kind: 'info' | 'tool' | 'ok' | 'error';
}

export interface Observation {
  ok: boolean;
  summary: string;
  result?: unknown;
}

export interface AgentRun {
  goal: string;
  lang: AgentLang;
  state: AgentState;
  scenario: Scenario | null;
  stepIndex: number;
  attempt: number;
  iterations: number;
  statuses: StepStatus[];
  memory: Memory;
  call: ToolCall | null;
  observation: Observation | null;
  log: LogEntry[];
  metrics: { toolCalls: number; failures: number; retries: number };
  conclusion: string | null;
  failure: L | null;
}

export function createRun(goal: string, lang: AgentLang): AgentRun {
  return {
    goal: goal.trim().slice(0, LIMITS.maxGoal),
    lang,
    state: 'goal',
    scenario: null,
    stepIndex: 0,
    attempt: 0,
    iterations: 0,
    statuses: [],
    memory: {},
    call: null,
    observation: null,
    log: [],
    metrics: { toolCalls: 0, failures: 0, retries: 0 },
    conclusion: null,
    failure: null,
  };
}

// #region snippet:planner
/** Planejador por regras (sem LLM): o primeiro cenário com um termo-chave presente no objetivo define o plano */
export function plan(goal: string): Scenario | null {
  const tokens = new Set(words(stripAccents(goal.toLowerCase())));
  return SCENARIOS.find((s) => s.keywords.some((k) => tokens.has(k))) ?? null;
}
// #endregion

export function runTool(call: ToolCall, lang: AgentLang): unknown {
  switch (call.tool) {
    case 'search':
      return search(call.query, lang);
    case 'calculator':
      return calculate(call.expression);
    case 'document':
      return analyzeDocument(call.id, lang);
    case 'data':
      return queryData(call.query);
  }
}

export const isFinished = (run: AgentRun): boolean => run.state === 'done' || run.state === 'failed';

// #region snippet:state-machine
/** Uma transição da máquina de estados; função pura: devolve um novo AgentRun */
export function step(run: AgentRun, config: AgentConfig, random: () => number): AgentRun {
  if (isFinished(run)) return run;
  const r: AgentRun = { ...run, log: [...run.log], statuses: [...run.statuses], metrics: { ...run.metrics } };
  const log = (state: AgentState, text: L, kind: LogEntry['kind'] = 'info') => r.log.push({ n: r.log.length + 1, state, text, kind });
  const current: PlanStep | undefined = r.scenario?.steps[r.stepIndex];
  const fail = (reason: L) => {
    r.state = 'failed';
    r.failure = reason;
    if (current) r.statuses[r.stepIndex] = 'failed';
    log('failed', reason, 'error');
  };

  switch (r.state) {
    case 'goal':
      log('goal', l(`Objetivo recebido: “${r.goal}”`, `Goal received: “${r.goal}”`));
      r.state = 'planning';
      break;
    case 'planning': {
      r.scenario = plan(r.goal);
      if (!r.scenario) {
        fail(l('Nenhuma regra de planejamento corresponde ao objetivo (o agente não “entende” texto livre).', 'No planning rule matches the goal (the agent does not “understand” free text).'));
        break;
      }
      r.statuses = r.scenario.steps.map(() => 'pending');
      log('planning', l(`Regra “${r.scenario.keywords.join(' | ')}” → plano “${r.scenario.name.pt}” com ${r.scenario.steps.length} passos`, `Rule “${r.scenario.keywords.join(' | ')}” → plan “${r.scenario.name.en}” with ${r.scenario.steps.length} steps`));
      r.state = 'select';
      break;
    }
    case 'select': {
      const s = current!;
      r.call = s.input(r.memory, r.lang);
      r.statuses[r.stepIndex] = 'running';
      log('select', l(`Passo ${r.stepIndex + 1} (${s.purpose.pt}): ferramenta “${s.tool}” escolhida pelo plano → ${display(r.call)}`, `Step ${r.stepIndex + 1} (${s.purpose.en}): tool “${s.tool}” chosen by the plan → ${display(r.call)}`), 'tool');
      r.state = 'execute';
      break;
    }
    case 'execute': {
      if (r.iterations >= config.maxIterations) {
        fail(l(`Limite de ${config.maxIterations} iterações atingido.`, `Limit of ${config.maxIterations} iterations reached.`));
        break;
      }
      r.iterations++;
      r.metrics.toolCalls++;
      const call = r.call!;
      if (config.unavailable === call.tool || random() < config.failureRate) {
        r.metrics.failures++;
        r.observation = { ok: false, summary: config.unavailable === call.tool ? 'ToolUnavailable (503)' : 'Timeout' };
      } else {
        try {
          const result = runTool(call, r.lang);
          r.observation = { ok: true, result, summary: current!.summarize(result, r.lang) };
        } catch (e) {
          r.metrics.failures++;
          r.observation = { ok: false, summary: e instanceof Error ? e.message : 'error' };
        }
      }
      log('execute', l(`Executando ${display(call)}`, `Running ${display(call)}`), 'tool');
      r.state = 'observe';
      break;
    }
    case 'observe': {
      const o = r.observation!;
      log('observe', o.ok ? l(`Observação: ${o.summary}`, `Observation: ${o.summary}`) : l(`Falha simulada: ${o.summary}`, `Simulated failure: ${o.summary}`), o.ok ? 'ok' : 'error');
      r.state = 'evaluate';
      break;
    }
    case 'evaluate': {
      const s = current!;
      const o = r.observation!;
      if (o.ok && s.check(o.result)) {
        r.memory = { ...r.memory, [s.id]: o.result };
        r.statuses[r.stepIndex] = 'done';
        log('evaluate', l(`Critério do passo ${r.stepIndex + 1} atendido.`, `Step ${r.stepIndex + 1} criterion met.`), 'ok');
        r.stepIndex++;
        r.attempt = 0;
        if (r.stepIndex < r.scenario!.steps.length) r.state = 'select';
        else {
          r.state = 'done';
          r.conclusion = r.scenario!.conclude(r.memory, r.lang);
          log('done', l('Todos os passos concluídos: resposta montada a partir das observações.', 'All steps completed: answer built from the observations.'), 'ok');
        }
      } else if (r.attempt < config.retries) {
        r.attempt++;
        r.metrics.retries++;
        log('evaluate', l(`Resultado insuficiente: nova tentativa ${r.attempt}/${config.retries}.`, `Insufficient result: retry ${r.attempt}/${config.retries}.`), 'error');
        r.state = 'execute';
      } else {
        fail(l(`Passo ${r.stepIndex + 1} falhou após ${config.retries} retentativa(s).`, `Step ${r.stepIndex + 1} failed after ${config.retries} retr${config.retries === 1 ? 'y' : 'ies'}.`));
      }
      break;
    }
  }
  return r;
}
// #endregion

/** Executa até terminar (com teto de segurança) */
export function runToEnd(run: AgentRun, config: AgentConfig, random: () => number): AgentRun {
  let r = run;
  for (let i = 0; i < 500 && !isFinished(r); i++) r = step(r, config, random);
  return r;
}
