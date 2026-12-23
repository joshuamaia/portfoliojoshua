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

export type StepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';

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
  /** Cenário já definido (personalizado ou plano validado de LLM): pula o planejador por regras */
  preset: Scenario | null;
}

export function createRun(goal: string, lang: AgentLang, preset: Scenario | null = null): AgentRun {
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
    preset,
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

  /** Próximo passo, ou fim: concluído se ao menos um passo deu certo (e todos, na condição “all”) */
  const advance = () => {
    r.stepIndex++;
    r.attempt = 0;
    if (r.stepIndex < r.scenario!.steps.length) {
      r.state = 'select';
      return;
    }
    if (!Object.keys(r.memory).length) {
      r.stepIndex = r.scenario!.steps.length - 1;
      r.state = 'failed';
      r.failure = l('Nenhum passo produziu resultado.', 'No step produced a result.');
      log('failed', r.failure, 'error');
      return;
    }
    r.state = 'done';
    r.conclusion = r.scenario!.conclude(r.memory, r.lang);
    log('done', l('Passos concluídos: resposta montada a partir das observações.', 'Steps completed: answer built from the observations.'), 'ok');
  };

  switch (r.state) {
    case 'goal':
      log('goal', l(`Objetivo recebido: “${r.goal}”`, `Goal received: “${r.goal}”`));
      r.state = 'planning';
      break;
    case 'planning': {
      r.scenario = r.preset ?? plan(r.goal);
      if (!r.scenario) {
        fail(l('Nenhuma regra de planejamento corresponde ao objetivo (o agente não “entende” texto livre).', 'No planning rule matches the goal (the agent does not “understand” free text).'));
        break;
      }
      r.statuses = r.scenario.steps.map(() => 'pending');
      if (r.preset) log('planning', l(`Plano definido pelo usuário (validado): ${r.scenario.steps.length} passos · conclusão “${r.scenario.completion ?? 'all'}”`, `User-defined plan (validated): ${r.scenario.steps.length} steps · completion “${r.scenario.completion ?? 'all'}”`));
      else log('planning', l(`Regra “${r.scenario.keywords.join(' | ')}” → plano “${r.scenario.name.pt}” com ${r.scenario.steps.length} passos`, `Rule “${r.scenario.keywords.join(' | ')}” → plan “${r.scenario.name.en}” with ${r.scenario.steps.length} steps`));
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
        if (r.scenario!.completion === 'first') {
          r.statuses = r.statuses.map((st, i) => (i > r.stepIndex && st === 'pending' ? 'skipped' : st));
          r.state = 'done';
          r.conclusion = r.scenario!.conclude(r.memory, r.lang);
          log('done', l('Condição “primeiro sucesso” atendida: os passos restantes não são executados.', '“First success” condition met: the remaining steps are not run.'), 'ok');
          break;
        }
        advance();
      } else if (r.attempt < config.retries) {
        r.attempt++;
        r.metrics.retries++;
        log('evaluate', l(`Resultado insuficiente: nova tentativa ${r.attempt}/${config.retries}.`, `Insufficient result: retry ${r.attempt}/${config.retries}.`), 'error');
        r.state = 'execute';
      } else if ((r.scenario!.completion ?? 'all') !== 'all') {
        r.statuses[r.stepIndex] = 'failed';
        log('evaluate', l(`Passo ${r.stepIndex + 1} sem resultado após ${config.retries} retentativa(s); a condição “${r.scenario!.completion}” permite seguir.`, `Step ${r.stepIndex + 1} without result after ${config.retries} retr${config.retries === 1 ? 'y' : 'ies'}; the “${r.scenario!.completion}” condition allows continuing.`), 'error');
        advance();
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
