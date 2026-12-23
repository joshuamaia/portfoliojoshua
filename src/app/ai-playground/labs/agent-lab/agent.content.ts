import { L } from '../../../i18n/i18n';
import { CodeRef } from '../../../engineering-playground/shared/lab-code.component';
import { AiEducation } from '../../ai-lab.model';
import { l } from '../../shared/ai-text';
import { AgentState } from './agent.engine';

export const STATE_NAMES: Record<AgentState, L> = {
  goal: l('Objetivo', 'Goal'),
  planning: l('Planejamento', 'Planning'),
  select: l('Seleção de ferramenta', 'Tool selection'),
  execute: l('Execução', 'Execution'),
  observe: l('Observação', 'Observation'),
  evaluate: l('Avaliação', 'Evaluation'),
  done: l('Conclusão', 'Conclusion'),
  failed: l('Falhou', 'Failed'),
};

export const CODE: CodeRef[] = [
  { id: 'state-machine', title: l('Máquina de estados do agente (agent.engine.ts)', 'Agent state machine (agent.engine.ts)') },
  { id: 'planner', title: l('Planejador por regras (agent.engine.ts)', 'Rule-based planner (agent.engine.ts)') },
  { id: 'tool-search', title: l('Ferramenta de busca (agent.tools.ts)', 'Search tool (agent.tools.ts)') },
  { id: 'tool-data', title: l('Ferramenta de consulta de dados (agent.tools.ts)', 'Data query tool (agent.tools.ts)') },
  { id: 'tool-document', title: l('Ferramenta de análise de documento (agent.tools.ts)', 'Document analysis tool (agent.tools.ts)') },
];

export const TEXT = {
  noLlm: l('Sem LLM', 'No LLM'),
  noLlmText: l('o planejamento é feito por regras determinísticas (termos-chave → plano fixo). As ferramentas executam código real sobre dados fictícios; as falhas são simuladas.', 'planning uses deterministic rules (keywords → fixed plan). Tools run real code on fictional data; failures are simulated.'),
  goal: l('Objetivo', 'Goal'),
  scenarios: l('Cenários', 'Scenarios'),
  goalHint: l('Você pode editar o objetivo: o planejador procura termos-chave; sem correspondência, o agente falha no planejamento.', 'You can edit the goal: the planner looks for keywords; with no match, the agent fails at planning.'),
  settings: l('Configuração', 'Settings'),
  failureRate: l('Taxa de falha simulada', 'Simulated failure rate'),
  retries: l('Retentativas por passo', 'Retries per step'),
  maxIterations: l('Limite de iterações', 'Iteration limit'),
  unavailable: l('Ferramenta indisponível', 'Unavailable tool'),
  none: l('nenhuma', 'none'),
  seed: l('Semente', 'Seed'),
  step: l('Próximo passo', 'Next step'),
  auto: l('Executar automaticamente', 'Run automatically'),
  pause: l('Pausar', 'Pause'),
  finish: l('Executar até o fim', 'Run to the end'),
  reset: l('Reiniciar', 'Reset'),
  flow: l('Fluxo de execução', 'Execution flow'),
  loop: l('↺ próximo passo ou retentativa volta à seleção/execução', '↺ next step or retry returns to selection/execution'),
  current: l('Estado atual', 'Current state'),
  stepOf: l('Passo', 'Step'),
  attempt: l('Tentativa', 'Attempt'),
  call: l('Chamada', 'Call'),
  observation: l('Observação', 'Observation'),
  plan: l('Plano', 'Plan'),
  noPlan: l('O plano aparece depois da etapa de planejamento.', 'The plan appears after the planning stage.'),
  status: l('situação', 'status'),
  pending: l('pendente', 'pending'),
  running: l('em execução', 'running'),
  doneStatus: l('concluído', 'done'),
  failedStatus: l('falhou', 'failed'),
  metrics: l('Métricas', 'Metrics'),
  iterations: l('Iterações', 'Iterations'),
  toolCalls: l('Chamadas de ferramenta', 'Tool calls'),
  failures: l('Falhas', 'Failures'),
  retriesDone: l('Retentativas', 'Retries'),
  success: l('Sucesso das chamadas', 'Call success'),
  log: l('Histórico de ações', 'Action history'),
  emptyLog: l('Use “Próximo passo” ou “Executar automaticamente”.', 'Use “Next step” or “Run automatically”.'),
  conclusion: l('Conclusão do agente', 'Agent conclusion'),
  conclusionNote: l('Texto montado por modelo de frase a partir das observações (não gerado por IA).', 'Text assembled from a sentence template using the observations (not AI-generated).'),
  failed: l('Execução interrompida', 'Execution stopped'),
  tools: l('Ferramentas disponíveis', 'Available tools'),
};

export const EDUCATION: AiEducation = {
  steps: [
    l('Escolha um dos quatro cenários (ou edite o objetivo).', 'Pick one of the four scenarios (or edit the goal).'),
    l('Avance passo a passo para ver cada transição da máquina de estados, ou execute automaticamente.', 'Step through each state machine transition, or run automatically.'),
    l('Aumente a taxa de falha ou torne uma ferramenta indisponível e observe retentativas, limite de iterações e falhas.', 'Raise the failure rate or make a tool unavailable and watch retries, the iteration limit and failures.'),
    l('Acompanhe o histórico, as métricas e a conclusão montada a partir das observações.', 'Follow the history, the metrics and the conclusion built from the observations.'),
  ],
  what: l('Um agente de IA é um sistema que persegue um objetivo em ciclos: planeja, escolhe uma ferramenta, executa, observa o resultado e decide o próximo passo.', 'An AI agent is a system that pursues a goal in cycles: it plans, chooses a tool, runs it, observes the result and decides the next step.'),
  how: l(
    'Aqui o ciclo é uma máquina de estados explícita: Objetivo → Planejamento → Seleção de ferramenta → Execução → Observação → Avaliação, repetindo até a Conclusão. Em agentes reais, um LLM decide o plano e a ferramenta a cada volta (padrão ReAct); neste laboratório, essas decisões vêm de regras fixas, para que cada transição seja previsível e auditável.',
    'Here the loop is an explicit state machine: Goal → Planning → Tool selection → Execution → Observation → Evaluation, repeating until the Conclusion. In real agents an LLM decides the plan and the tool on every turn (the ReAct pattern); in this lab those decisions come from fixed rules, so each transition is predictable and auditable.',
  ),
  where: l('Assistentes que consultam sistemas internos, automação de suporte, copilotos de código, investigação de incidentes e fluxos de pesquisa.', 'Assistants that query internal systems, support automation, coding copilots, incident investigation and research workflows.'),
  problem: l('Tarefas de vários passos exigem buscar dados em fontes diferentes, combinar resultados e lidar com falhas; o ciclo agente organiza isso.', 'Multi-step tasks require fetching data from different sources, combining results and handling failures; the agent loop organizes that.'),
  corporate: l('Triagem de incidentes, conciliação de documentos, consultas a ERPs/CRMs, preparação de relatórios e planejamento operacional, com limites, auditoria e aprovação humana.', 'Incident triage, document reconciliation, ERP/CRM lookups, report preparation and operational planning, with limits, auditing and human approval.'),
  algorithms: [
    { name: l('Máquina de estados finita', 'Finite state machine'), text: l('Função pura step(run) → run: cada transição gera um novo estado e uma entrada no histórico.', 'Pure function step(run) → run: each transition produces a new state and a history entry.') },
    { name: l('Planejamento por regras', 'Rule-based planning'), text: l('Correspondência de termos-chave normalizados no objetivo com planos predefinidos.', 'Matching normalized keywords in the goal against predefined plans.') },
    { name: l('Retentativa com limite', 'Bounded retry'), text: l('Falhas e resultados insuficientes são repetidos até N vezes; um limite global de iterações impede laços infinitos.', 'Failures and insufficient results are retried up to N times; a global iteration limit prevents infinite loops.') },
    { name: l('Ferramentas', 'Tools'), text: l('Busca TF-IDF, avaliador de expressões sem eval, extração por expressões regulares e consulta com filtro/agrupamento.', 'TF-IDF search, an eval-free expression evaluator, regex extraction and a filter/group query.') },
  ],
  limitations: [
    l('Não há raciocínio: objetivos fora das regras não são atendidos, e o plano não se adapta às observações.', 'There is no reasoning: goals outside the rules are not handled, and the plan does not adapt to observations.'),
    l('Dados e documentos são fictícios e pequenos; falhas são sorteadas, não reais.', 'Data and documents are fictional and small; failures are random draws, not real ones.'),
    l('A conclusão é um modelo de frase preenchido, não um texto gerado.', 'The conclusion is a filled sentence template, not generated text.'),
  ],
  demoVsProduction: l(
    'Em produção, um LLM com chamada de ferramentas (function calling) escolhe ações a cada ciclo; o código ao redor continua sendo esta máquina de estados: limites de iterações e custo, retentativas com backoff, validação das entradas das ferramentas, permissões, registro de auditoria e aprovação humana para ações sensíveis.',
    'In production, an LLM with tool calling (function calling) picks actions on each loop; the surrounding code is still this state machine: iteration and cost limits, retries with backoff, tool input validation, permissions, audit logging and human approval for sensitive actions.',
  ),
};
