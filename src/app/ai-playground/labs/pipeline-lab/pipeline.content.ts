import { L } from '../../../i18n/i18n';
import { CodeRef } from '../../../engineering-playground/shared/lab-code.component';
import { AiEducation } from '../../ai-lab.model';
import { ComponentCategory, EdgeCondition } from '../../core/pipeline/pipeline.model';
import { IssueCode } from '../../core/pipeline/pipeline.validate';
import { ImportError } from '../../core/pipeline/pipeline.io';
import { l } from '../../shared/ai-text';

export const CATEGORY_NAMES: Record<ComponentCategory, L> = {
  input: l('Entrada', 'Input'),
  data: l('Dados', 'Data'),
  retrieval: l('Recuperação', 'Retrieval'),
  generation: l('Geração', 'Generation'),
  agents: l('Agentes', 'Agents'),
  quality: l('Qualidade e segurança', 'Quality and safety'),
  operations: l('Operação', 'Operations'),
  output: l('Saída', 'Output'),
};

export const CONDITION_NAMES: Record<EdgeCondition, L> = {
  always: l('sempre (sucesso)', 'always (success)'),
  hit: l('cache hit', 'cache hit'),
  miss: l('cache miss', 'cache miss'),
  pass: l('aprovado', 'passed'),
  blocked: l('bloqueado', 'blocked'),
  fail: l('reprovado', 'failed check'),
  error: l('erro (fallback)', 'error (fallback)'),
};

export const ISSUE_TEXT: Record<IssueCode, L> = {
  'too-many-nodes': l('Mais componentes que o limite ({n}).', 'More components than the limit ({n}).'),
  'too-many-edges': l('Mais conexões que o limite.', 'More connections than the limit.'),
  'unknown-type': l('Tipo de componente desconhecido.', 'Unknown component type.'),
  'no-source': l('Nenhum componente de entrada (User Input ou Document Loader).', 'No input component (User Input or Document Loader).'),
  'no-output': l('Falta o componente Final Output.', 'The Final Output component is missing.'),
  cycle: l('Há um ciclo: o pipeline precisa ser um grafo acíclico.', 'There is a cycle: the pipeline must be an acyclic graph.'),
  'self-loop': l('Um componente conectado a ele mesmo.', 'A component connected to itself.'),
  'duplicate-edge': l('Conexão duplicada.', 'Duplicate connection.'),
  'dangling-edge': l('Conexão para um componente que não existe.', 'Connection to a component that does not exist.'),
  'type-mismatch': l('{node}: nenhum dado compatível chega pelas conexões (espera {types}).', '{node}: no compatible data reaches it through its connections (expects {types}).'),
  'missing-input': l('{node}: faltam dados de entrada ({types}).', '{node}: input data missing ({types}).'),
  'invalid-condition': l('{node}: condição de conexão que este componente não produz.', '{node}: connection condition this component does not produce.'),
  unreachable: l('{node}: não recebe nenhuma conexão e não será executado.', '{node}: receives no connection and will not run.'),
};

export const IMPORT_ERRORS: Record<ImportError, L> = {
  'too-large': l('Arquivo maior que 64 KB.', 'File larger than 64 KB.'),
  'not-json': l('O arquivo não é um JSON válido.', 'The file is not valid JSON.'),
  schema: l('Estrutura inválida ({d}).', 'Invalid structure ({d}).'),
  'unknown-type': l('Tipo de componente desconhecido ({d}).', 'Unknown component type ({d}).'),
  'too-many-nodes': l('Componentes demais.', 'Too many components.'),
  'too-many-edges': l('Conexões demais.', 'Too many connections.'),
};

export const KIND_NAMES: Record<'real' | 'model' | 'educational', L> = {
  real: l('algoritmo real', 'real algorithm'),
  model: l('modelo local (opcional)', 'local model (optional)'),
  educational: l('simulação educacional', 'educational simulation'),
};

export const CODE: CodeRef[] = [
  { id: 'runner', title: l('Executor: ordem topológica, condições, retries e fallback (pipeline.engine.ts)', 'Runner: topological order, conditions, retries and fallback (pipeline.engine.ts)') },
  { id: 'validate', title: l('Validação de tipos, componentes e ciclos (pipeline.validate.ts)', 'Type, component and cycle validation (pipeline.validate.ts)') },
  { id: 'toposort', title: l('Ordenação topológica de Kahn (pipeline.validate.ts)', 'Kahn’s topological sort (pipeline.validate.ts)') },
  { id: 'import', title: l('Importação JSON validada (pipeline.io.ts)', 'Validated JSON import (pipeline.io.ts)') },
  { id: 'services', title: l('Serviços reais injetados nos componentes (pipeline-lab.component.ts)', 'Real services injected into components (pipeline-lab.component.ts)') },
  { id: 'guardrails', title: l('Guardrails (guardrails.ts)', 'Guardrails (guardrails.ts)') },
  { id: 'parser', title: l('Output Parser sem eval (components.ts)', 'Output Parser without eval (components.ts)') },
  { id: 'validator', title: l('Response Validator (components.ts)', 'Response Validator (components.ts)') },
];

export const TEXT = {
  canvas: l('Canvas do pipeline', 'Pipeline canvas'),
  canvasHelp: l('Arraste os componentes com o mouse ou o dedo. Pelo teclado: Tab até um componente, setas movem (Shift = passo maior), Enter seleciona, Delete remove.', 'Drag components with the mouse or a finger. With the keyboard: Tab to a component, arrows move it (Shift = larger step), Enter selects, Delete removes.'),
  palette: l('Componentes', 'Components'),
  add: l('Adicionar {c}', 'Add {c}'),
  preset: l('Modelo pronto', 'Preset'),
  choosePreset: l('Carregar um modelo pronto…', 'Load a preset…'),
  name: l('Nome do pipeline', 'Pipeline name'),
  clear: l('Limpar canvas', 'Clear canvas'),
  exportJson: l('Exportar JSON', 'Export JSON'),
  importJson: l('Importar JSON (até 64 KB)', 'Import JSON (up to 64 KB)'),
  imported: l('Pipeline importado.', 'Pipeline imported.'),
  limit: l('Limite de {n} componentes.', 'Limit of {n} components.'),
  inspector: l('Componente selecionado', 'Selected component'),
  noSelection: l('Selecione um componente no canvas para configurar e conectar.', 'Select a component on the canvas to configure and connect it.'),
  inputs: l('Entradas', 'Inputs'),
  outputs: l('Saídas', 'Outputs'),
  anyOf: l('qualquer um de', 'any of'),
  allOf: l('todos', 'all of'),
  passThrough: l('repassa os dados recebidos', 'passes received data through'),
  config: l('Configuração', 'Configuration'),
  connections: l('Conexões de saída', 'Outgoing connections'),
  connectTo: l('Conectar a', 'Connect to'),
  condition: l('Condição', 'Condition'),
  connect: l('Conectar', 'Connect'),
  connectClick: l('Conectar clicando no destino', 'Connect by clicking the target'),
  connecting: l('Clique no componente de destino (Esc cancela).', 'Click the target component (Esc cancels).'),
  removeEdge: l('Remover conexão', 'Remove connection'),
  removeNode: l('Remover componente', 'Remove component'),
  forceFail: l('Forçar falha neste componente', 'Force failure on this component'),
  validation: l('Validação', 'Validation'),
  valid: l('Pipeline válido: {n} componentes, {e} conexões.', 'Valid pipeline: {n} components, {e} connections.'),
  error: l('erro', 'error'),
  warning: l('aviso', 'warning'),
  execution: l('Execução', 'Execution'),
  failureRate: l('Taxa de falha simulada', 'Simulated failure rate'),
  retries: l('Retentativas', 'Retries'),
  seed: l('Semente', 'Seed'),
  run: l('Executar tudo', 'Run all'),
  step: l('Próxima etapa', 'Next step'),
  resetRun: l('Reiniciar execução', 'Reset run'),
  clearCache: l('Limpar cache ({n})', 'Clear cache ({n})'),
  invalidRun: l('Corrija os erros de validação antes de executar.', 'Fix the validation errors before running.'),
  status_running: l('Em execução', 'Running'),
  status_done: l('Concluído', 'Done'),
  status_failed: l('Falhou', 'Failed'),
  status_timeout: l('Tempo esgotado', 'Timed out'),
  log: l('Log de execução', 'Execution log'),
  step_ok: l('ok', 'ok'),
  step_skipped: l('ignorado (condição não satisfeita)', 'skipped (condition not met)'),
  step_failed: l('falhou', 'failed'),
  step_fallback: l('fallback', 'fallback'),
  attempts: l('{n} tentativa(s)', '{n} attempt(s)'),
  wrote: l('Escreveu', 'Wrote'),
  io: l('Dados produzidos', 'Produced data'),
  output: l('Saída final', 'Final output'),
  notes: l('Avisos', 'Notes'),
  metrics: l('Métricas', 'Metrics'),
  totalMs: l('Tempo total', 'Total time'),
  steps: l('Etapas executadas', 'Steps run'),
  failures: l('Falhas', 'Failures'),
  slowest: l('Etapa mais lenta', 'Slowest step'),
  modelNote: l('Opcional: com um LLM local carregado, o componente LLM (modo local) gera de verdade; sem ele, usa a resposta extrativa ou uma simulação identificada.', 'Optional: with a local LLM loaded, the LLM component (local mode) really generates; without it, it uses the extractive answer or a labeled simulation.'),
  kind: l('Natureza', 'Nature'),
  saved: l('O pipeline e o cache ficam salvos só neste navegador.', 'The pipeline and the cache are saved in this browser only.'),
  position: l('posição ({x}, {y})', 'position ({x}, {y})'),
  short_ok: l('ok', 'ok'),
  short_skipped: l('ignorado', 'skipped'),
  short_failed: l('falhou', 'failed'),
  short_fallback: l('fallback', 'fallback'),
} as const;

export const EDUCATION: AiEducation = {
  steps: [
    l('Carregue um modelo pronto (RAG, agente, seguro, com cache) ou monte o seu a partir da paleta.', 'Load a preset (RAG, agent, secure, with cache) or build your own from the palette.'),
    l('Conecte os componentes, escolha condições (sucesso, cache hit/miss, bloqueado, erro) e configure cada um.', 'Connect components, choose conditions (success, cache hit/miss, blocked, error) and configure each one.'),
    l('Veja a validação de tipos, componentes obrigatórios e ciclos; corrija os erros.', 'Check the validation of types, required components and cycles; fix the errors.'),
    l('Execute tudo ou passo a passo, simule falhas e retentativas, e inspecione log, dados e métricas.', 'Run everything or step by step, simulate failures and retries, and inspect the log, data and metrics.'),
  ],
  what: l(
    'Um pipeline de IA encadeia etapas (entrada, preparação de documentos, recuperação, montagem de prompt, modelo, validação e saída) em um fluxo observável e com tratamento de falhas.',
    'An AI pipeline chains steps (input, document preparation, retrieval, prompt assembly, model, validation and output) into an observable flow with failure handling.',
  ),
  how: l(
    'O canvas descreve um grafo acíclico. O validador confere se cada componente recebe os tipos de dado que exige e se não há ciclos. O executor percorre os nós em ordem topológica, ativa cada um quando uma conexão de entrada está ativa, simula falhas com retentativas e segue conexões de erro como fallback. Cada componente executa o algoritmo real dos outros laboratórios.',
    'The canvas describes an acyclic graph. The validator checks that each component receives the data types it requires and that there are no cycles. The runner visits nodes in topological order, activates each one when an incoming connection is active, simulates failures with retries and follows error connections as fallback. Each component runs the real algorithm from the other labs.',
  ),
  where: l('Orquestradores como LangChain, LlamaIndex, Haystack, Semantic Kernel, Prompt Flow e fluxos em Airflow ou Step Functions.', 'Orchestrators such as LangChain, LlamaIndex, Haystack, Semantic Kernel, Prompt Flow and flows in Airflow or Step Functions.'),
  problem: l(
    'Aplicações de IA reais não são uma chamada ao modelo: precisam de recuperação, segurança, validação, cache, observabilidade e fallback. Modelar o fluxo explicitamente torna esses pontos visíveis e testáveis.',
    'Real AI applications are not one model call: they need retrieval, safety, validation, caching, observability and fallback. Modeling the flow explicitly makes those points visible and testable.',
  ),
  corporate: l(
    'Arquiteturas corporativas de GenAI separam responsabilidades em etapas com contratos de dados, guardrails na entrada e na saída, cache para custo e latência, e telemetria por etapa para auditoria.',
    'Corporate GenAI architectures split responsibilities into steps with data contracts, guardrails on input and output, caching for cost and latency, and per-step telemetry for auditing.',
  ),
  math: l(
    'Ordenação topológica (Kahn): repete “remova um nó sem entradas” — O(V + E); se sobrar nó, há ciclo.\nTentativas por etapa ≤ 1 + retentativas; P(falhar todas) = pᵏ⁺¹ para taxa p.\nCache: hit rate = hits / (hits + misses).',
    'Topological sort (Kahn): repeat “remove a node with no inputs” — O(V + E); if nodes remain, there is a cycle.\nAttempts per step ≤ 1 + retries; P(all fail) = pᵏ⁺¹ for rate p.\nCache: hit rate = hits / (hits + misses).',
  ),
  algorithms: [
    { name: l('Kahn + checagem de tipos', 'Kahn + type checking'), text: l('Propaga os tipos disponíveis pela ordem topológica e confere as entradas de cada nó.', 'Propagates the available types along the topological order and checks each node’s inputs.') },
    { name: l('Execução condicional', 'Conditional execution'), text: l('Conexões com condição (hit, miss, pass, blocked, fail, error) decidem os caminhos.', 'Connections with conditions (hit, miss, pass, blocked, fail, error) decide the paths.') },
    { name: l('Retry e fallback', 'Retry and fallback'), text: l('Falhas simuladas com semente; esgotadas as tentativas, segue a conexão de erro se existir.', 'Seeded simulated failures; once attempts are exhausted, follows the error connection if any.') },
    { name: l('Componentes reais', 'Real components'), text: l('Chunking, TF-IDF, recuperação, tokenizador, guardrails, parser, validador e cache são os mesmos algoritmos dos outros laboratórios.', 'Chunking, TF-IDF, retrieval, tokenizer, guardrails, parser, validator and cache are the same algorithms as the other labs.') },
  ],
  technologies: ['SVG + Pointer Events', 'Grafo acíclico (DAG)', 'Registro extensível de componentes', 'localStorage', 'Transformers.js (opcional)'],
  examples: [
    l('Preset “Otimizado com cache”: execute duas vezes; a segunda segue o caminho de cache hit.', '“Optimized with cache” preset: run twice; the second run follows the cache-hit path.'),
    l('Preset “GenAI seguro”: a entrada com e-mail é mascarada e uma tentativa de injection é bloqueada.', '“Secure GenAI” preset: input with an email is masked and an injection attempt is blocked.'),
    l('Ponha a taxa de falha em 50% com 0 retentativas e veja o fallback ou a falha do pipeline.', 'Set the failure rate to 50% with 0 retries and watch the fallback or the pipeline failure.'),
  ],
  limitations: [
    l('Execução sequencial na ordem topológica (sem paralelismo real entre ramos).', 'Sequential execution in topological order (no real parallelism between branches).'),
    l('Até 24 componentes e 48 conexões; sem código arbitrário: só componentes do registro.', 'Up to 24 components and 48 connections; no arbitrary code: only registered components.'),
    l('As falhas são simuladas; não há rede, filas ou serviços externos.', 'Failures are simulated; there is no network, queues or external services.'),
    l('Sem modelo carregado, LLM e agente usam alternativas extrativas ou simulações identificadas.', 'Without a loaded model, the LLM and agent use extractive alternatives or labeled simulations.'),
  ],
  demoVsProduction: l(
    'Aqui tudo roda no navegador, com dados fictícios e falhas simuladas. Em produção, cada etapa é um serviço ou função com timeouts, filas, idempotência, tracing distribuído, versionamento de prompts e avaliação contínua.',
    'Here everything runs in the browser, with fictional data and simulated failures. In production, each step is a service or function with timeouts, queues, idempotency, distributed tracing, prompt versioning and continuous evaluation.',
  ),
};
