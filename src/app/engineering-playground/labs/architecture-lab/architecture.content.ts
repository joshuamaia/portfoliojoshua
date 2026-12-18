import { Lang } from '../../../i18n/i18n';
import { LabGuide } from '../../lab.model';
import { BreakerState, LbStrategy, NodeKind, Outcome, SimEvent } from './sim.model';

const t = (pt: string, en: string) => ({ pt, en });
const sec = (ms: number) => (ms / 1000).toFixed(1);
const secPt = (ms: number) => sec(ms).replace('.', ',');

const pt = {
  banner: 'Simulação educacional: nenhum servidor real é chamado. Requisições, filas, falhas e métricas vêm de um modelo de eventos discretos executado no seu navegador.',
  scenario: 'Cenário',
  lessonsTitle: 'O que observar',
  play: 'Iniciar',
  pause: 'Pausar',
  resume: 'Continuar',
  reset: 'Reiniciar simulação',
  speed: 'Velocidade',
  speedValue: (x: number): string => `${String(x).replace('.', ',')}×`,
  clock: (ms: number): string => `Tempo simulado: ${secPt(ms)} s`,
  paused: 'pausado',
  reducedMotion: 'Movimento reduzido: o tráfego animado fica oculto; métricas e diagrama continuam atualizando.',
  settings: 'Parâmetros',
  focusOf: (name: string): string => `Os ajustes de serviço valem para: ${name}`,
  rps: 'Requisições por segundo',
  latency: 'Latência média do serviço (ms)',
  failure: 'Probabilidade de falha (%)',
  instances: 'Instâncias',
  capacity: 'Capacidade por instância (simultâneas)',
  queueSize: 'Fila máxima por instância',
  timeout: 'Timeout do cliente (ms)',
  lb: 'Estratégia de balanceamento',
  lbNames: { 'round-robin': 'Round-robin', 'least-connections': 'Least connections', random: 'Aleatória' } as Record<LbStrategy, string>,
  features: 'Mecanismos',
  breakerOn: 'Circuit Breaker ativo',
  retryOn: 'Retry ativo',
  jitterOn: 'Jitter no backoff',
  autoscaleOn: 'Autoescala ativa',
  actions: 'Falhas',
  kill: 'Derrubar uma instância',
  recover: 'Recuperar instância',
  diagram: 'Diagrama da arquitetura',
  diagramLabel: (name: string, n: number): string => `Diagrama do cenário ${name} com ${n} componentes. Os números de cada componente estão na tabela a seguir.`,
  kinds: {
    client: 'cliente',
    frontend: 'frontend',
    gateway: 'API gateway',
    bff: 'BFF',
    lb: 'balanceador',
    service: 'serviço',
    db: 'banco de dados',
    cache: 'cache',
    broker: 'broker',
    queue: 'fila',
    worker: 'consumidor',
    external: 'serviço externo',
  } as Record<NodeKind, string>,
  util: (p: number): string => `uso ${p}%`,
  queueShort: (n: number): string => `fila ${n}`,
  messages: (n: number): string => (n === 1 ? '1 mensagem' : `${n} mensagens`),
  hit: (p: number): string => `acertos ${p}%`,
  breakerStates: { closed: 'fechado', open: 'aberto', 'half-open': 'meio-aberto' } as Record<BreakerState, string>,
  breakerBadge: (s: string): string => `CB ${s}`,
  legendTitle: 'Legenda do tráfego',
  legend: { request: 'requisição', async: 'mensagem assíncrona', ok: 'resposta ok', fallback: 'fallback', error: 'erro / rejeição' },
  instanceLegend: 'Instâncias: cheia = ativa · vazada = aquecendo · tracejada = drenando · × = fora do ar',
  tableTitle: 'Componentes',
  colComponent: 'Componente',
  colInstances: 'Instâncias',
  colUtil: 'Utilização',
  colBusy: 'Em atendimento',
  colQueue: 'Na fila',
  colServed: 'Atendidas',
  instancesCell: (alive: number, total: number, warming: number): string => `${alive}/${total}${warming ? ` (${warming} aquecendo)` : ''}`,
  dashboard: 'Métricas (janela dos últimos 5 s simulados)',
  throughput: 'Vazão',
  perSecond: (v: string): string => `${v} req/s`,
  successRate: 'Sucesso',
  p50: 'Latência p50',
  p95: 'Latência p95',
  p99: 'Latência p99',
  inflight: 'Em andamento',
  attempts: 'Tentativas por segundo',
  retries: 'Retentativas (total)',
  cacheHit: 'Taxa de acerto do cache',
  breaker: 'Circuit Breaker',
  backlog: 'Backlog da fila',
  asyncDone: 'Mensagens processadas',
  asyncP95: 'p95 ponta a ponta (assíncrono)',
  totalStarted: 'Requisições geradas',
  outcomes: { ok: 'Sucesso', fallback: 'Fallback (degradado)', error: 'Erro', timeout: 'Timeout', rejected: 'Rejeitada (fila cheia)' } as Record<Outcome, string>,
  outcomesTitle: 'Resultados na janela',
  byTypeTitle: 'Por tipo de requisição',
  colType: 'Tipo',
  colOk: 'Sucesso',
  colFallback: 'Fallback',
  colFailed: 'Falhas',
  none: '—',
  charts: 'Últimos 60 s simulados',
  chartThroughput: 'Vazão (req/s)',
  chartP95: 'Latência p95 (ms)',
  chartErrors: 'Taxa de falha (%)',
  chartLabel: (name: string, last: string): string => `${name}: valor mais recente ${last}`,
  chartData: 'Dados dos gráficos',
  colTime: 'Tempo (s)',
  colInstancesShort: 'Instâncias',
  noData: 'Sem dados ainda: inicie a simulação.',
  log: 'Eventos',
  logEmpty: 'Nenhum evento relevante ainda.',
  event: (e: SimEvent, name: (id: string) => string): string => {
    const at = `[${secPt(e.t)} s]`;
    switch (e.kind) {
      case 'breaker':
        return `${at} Circuit Breaker ${e.state === 'open' ? 'ABRIU: chamadas vão direto para o fallback' : e.state === 'half-open' ? 'em MEIO-ABERTO: deixando passar chamadas de teste' : 'FECHOU: dependência recuperada'}`;
      case 'instance-down':
        return `${at} Instância de ${name(e.station)} caiu (${e.instances} ativas)`;
      case 'instance-up':
        return `${at} Instância de ${name(e.station)} voltou e está aquecendo`;
      case 'scale-out':
        return `${at} Autoescala: +1 instância em ${name(e.station)} (total ${e.instances}, aquecendo)`;
      case 'scale-in':
        return `${at} Autoescala: −1 instância em ${name(e.station)} (drenando; restam ${e.instances})`;
      case 'warm':
        return `${at} Nova instância de ${name(e.station)} pronta para receber tráfego`;
      case 'queue-full':
        return `${at} Fila de ${name(e.station)} cheia: requisições rejeitadas (503)`;
      case 'settings':
        return `${at} Parâmetros alterados`;
    }
  },
};

export type ArchText = typeof pt;

const en: ArchText = {
  banner: 'Educational simulation: no real server is called. Requests, queues, failures and metrics come from a discrete-event model running in your browser.',
  scenario: 'Scenario',
  lessonsTitle: 'What to watch',
  play: 'Start',
  pause: 'Pause',
  resume: 'Resume',
  reset: 'Restart simulation',
  speed: 'Speed',
  speedValue: (x) => `${x}×`,
  clock: (ms) => `Simulated time: ${sec(ms)} s`,
  paused: 'paused',
  reducedMotion: 'Reduced motion: animated traffic is hidden; metrics and the diagram keep updating.',
  settings: 'Parameters',
  focusOf: (name) => `Service settings apply to: ${name}`,
  rps: 'Requests per second',
  latency: 'Mean service latency (ms)',
  failure: 'Failure probability (%)',
  instances: 'Instances',
  capacity: 'Capacity per instance (concurrent)',
  queueSize: 'Max queue per instance',
  timeout: 'Client timeout (ms)',
  lb: 'Balancing strategy',
  lbNames: { 'round-robin': 'Round-robin', 'least-connections': 'Least connections', random: 'Random' },
  features: 'Mechanisms',
  breakerOn: 'Circuit Breaker on',
  retryOn: 'Retry on',
  jitterOn: 'Backoff jitter',
  autoscaleOn: 'Autoscaling on',
  actions: 'Failures',
  kill: 'Take an instance down',
  recover: 'Recover instance',
  diagram: 'Architecture diagram',
  diagramLabel: (name, n) => `Diagram of the ${name} scenario with ${n} components. Each component's numbers are in the table below.`,
  kinds: {
    client: 'client',
    frontend: 'frontend',
    gateway: 'API gateway',
    bff: 'BFF',
    lb: 'load balancer',
    service: 'service',
    db: 'database',
    cache: 'cache',
    broker: 'broker',
    queue: 'queue',
    worker: 'consumer',
    external: 'external service',
  },
  util: (p) => `util ${p}%`,
  queueShort: (n) => `queue ${n}`,
  messages: (n) => (n === 1 ? '1 message' : `${n} messages`),
  hit: (p) => `hits ${p}%`,
  breakerStates: { closed: 'closed', open: 'open', 'half-open': 'half-open' },
  breakerBadge: (s) => `CB ${s}`,
  legendTitle: 'Traffic legend',
  legend: { request: 'request', async: 'async message', ok: 'ok response', fallback: 'fallback', error: 'error / rejection' },
  instanceLegend: 'Instances: filled = active · hollow = warming up · dashed = draining · × = down',
  tableTitle: 'Components',
  colComponent: 'Component',
  colInstances: 'Instances',
  colUtil: 'Utilization',
  colBusy: 'In service',
  colQueue: 'Queued',
  colServed: 'Served',
  instancesCell: (alive, total, warming) => `${alive}/${total}${warming ? ` (${warming} warming up)` : ''}`,
  dashboard: 'Metrics (window of the last 5 simulated seconds)',
  throughput: 'Throughput',
  perSecond: (v) => `${v} req/s`,
  successRate: 'Success',
  p50: 'p50 latency',
  p95: 'p95 latency',
  p99: 'p99 latency',
  inflight: 'In flight',
  attempts: 'Attempts per second',
  retries: 'Retries (total)',
  cacheHit: 'Cache hit ratio',
  breaker: 'Circuit Breaker',
  backlog: 'Queue backlog',
  asyncDone: 'Messages processed',
  asyncP95: 'End-to-end p95 (async)',
  totalStarted: 'Requests generated',
  outcomes: { ok: 'Success', fallback: 'Fallback (degraded)', error: 'Error', timeout: 'Timeout', rejected: 'Rejected (queue full)' },
  outcomesTitle: 'Outcomes in the window',
  byTypeTitle: 'Per request type',
  colType: 'Type',
  colOk: 'Success',
  colFallback: 'Fallback',
  colFailed: 'Failures',
  none: '—',
  charts: 'Last 60 simulated seconds',
  chartThroughput: 'Throughput (req/s)',
  chartP95: 'p95 latency (ms)',
  chartErrors: 'Failure rate (%)',
  chartLabel: (name, last) => `${name}: latest value ${last}`,
  chartData: 'Chart data',
  colTime: 'Time (s)',
  colInstancesShort: 'Instances',
  noData: 'No data yet: start the simulation.',
  log: 'Events',
  logEmpty: 'No relevant events yet.',
  event: (e, name) => {
    const at = `[${sec(e.t)} s]`;
    switch (e.kind) {
      case 'breaker':
        return `${at} Circuit Breaker ${e.state === 'open' ? 'OPENED: calls go straight to the fallback' : e.state === 'half-open' ? 'is HALF-OPEN: letting trial calls through' : 'CLOSED: dependency recovered'}`;
      case 'instance-down':
        return `${at} An instance of ${name(e.station)} went down (${e.instances} active)`;
      case 'instance-up':
        return `${at} An instance of ${name(e.station)} came back and is warming up`;
      case 'scale-out':
        return `${at} Autoscaling: +1 instance on ${name(e.station)} (total ${e.instances}, warming up)`;
      case 'scale-in':
        return `${at} Autoscaling: −1 instance on ${name(e.station)} (draining; ${e.instances} left)`;
      case 'warm':
        return `${at} New instance of ${name(e.station)} ready for traffic`;
      case 'queue-full':
        return `${at} ${name(e.station)} queue full: requests rejected (503)`;
      case 'settings':
        return `${at} Parameters changed`;
    }
  },
};

export const ARCH_TEXT: Record<Lang, ArchText> = { 'pt-BR': pt, en };

export const ARCH_GUIDE: LabGuide = {
  steps: [
    t('Escolha um cenário e leia "O que observar".', 'Pick a scenario and read "What to watch".'),
    t('Inicie a simulação. Cada ponto que se move é uma requisição simulada de verdade, indo ou voltando entre componentes.', 'Start the simulation. Every moving dot is an actual simulated request, going to or coming back from a component.'),
    t('Mude os parâmetros (taxa, latência, falhas, instâncias, fila, timeout, balanceamento) e derrube instâncias para provocar falhas.', 'Change the parameters (rate, latency, failures, instances, queue, timeout, balancing) and take instances down to cause failures.'),
    t('Acompanhe as métricas, os gráficos e o log de eventos. Use câmera lenta para ver o tráfego e velocidades maiores para ver tendências.', 'Follow the metrics, charts and event log. Use slow motion to watch traffic and higher speeds to see trends.'),
  ],
  concepts: [
    {
      title: t('Simulação de eventos discretos', 'Discrete-event simulation'),
      text: t('O relógio salta de evento em evento (chegada, fim de atendimento, timeout, retentativa), guardados num heap. É o mesmo princípio de simuladores de redes e de filas.', 'The clock jumps from event to event (arrival, service completion, timeout, retry), kept in a heap. It is the same principle used by network and queueing simulators.'),
    },
    {
      title: t('Teoria das filas na prática', 'Queueing theory in practice'),
      text: t('Cada componente é um servidor com N instâncias × C atendimentos e fila limitada. Perto de 100% de utilização a espera cresce de forma não linear — por isso o p95 piora antes do p50.', 'Each component is a server with N instances × C slots and a bounded queue. Near 100% utilization waiting time grows non-linearly — which is why p95 degrades before p50.'),
    },
    {
      title: t('Métricas a partir de eventos', 'Metrics from events'),
      text: t('Vazão, percentis, taxa de erro, acerto de cache e backlog são calculados das conclusões registradas na janela dos últimos 5 s simulados — como um sistema de observabilidade faria.', 'Throughput, percentiles, error rate, cache hits and backlog are computed from the completions recorded in the last 5 simulated seconds — as an observability system would.'),
    },
    {
      title: t('Resiliência', 'Resilience'),
      text: t('Timeout, retry com backoff exponencial e jitter, Circuit Breaker (fechado/aberto/meio-aberto), fallback, rejeição por fila cheia e autoescala com aquecimento e drenagem.', 'Timeouts, retries with exponential backoff and jitter, Circuit Breaker (closed/open/half-open), fallback, queue-full rejection and autoscaling with warm-up and draining.'),
    },
  ],
  realVsSimulated: t(
    'Tudo neste laboratório é simulado: não existem servidores, rede ou banco de dados. O que é real é o modelo: chegadas de Poisson, tempos de serviço log-normais, filas por instância, balanceamento, cache LRU com TTL, Circuit Breaker e autoescala implementados em TypeScript e executados no navegador. Os números ilustram tendências; não são medições de nenhum produto.',
    'Everything in this lab is simulated: there are no servers, network or database. What is real is the model: Poisson arrivals, log-normal service times, per-instance queues, load balancing, an LRU cache with TTL, a Circuit Breaker and autoscaling, implemented in TypeScript and run in the browser. The numbers illustrate trends; they are not measurements of any product.',
  ),
};
