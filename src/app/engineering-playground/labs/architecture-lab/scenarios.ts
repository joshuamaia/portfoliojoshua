import { L } from '../../../i18n/i18n';
import { NodeKind, NodeSpec, Scenario, Settings, StationSpec } from './sim.model';

const t = (pt: string, en: string): L => ({ pt, en });

const node = (id: string, kind: NodeKind, label: L, x: number, y: number, station?: Partial<StationSpec>): NodeSpec => ({
  id,
  kind,
  label,
  x,
  y,
  station: station ? { instances: 1, capacity: 10, latency: 10, failure: 0, queueSize: 50, ...station } : undefined,
});

const CLIENT = (y = 1) => node('client', 'client', t('Clientes', 'Clients'), 0, y);
const DB = (id: string, x: number, y: number, label = t('Banco de dados', 'Database'), latency = 12) => node(id, 'db', label, x, y, { capacity: 30, latency, queueSize: 100 });

// #region snippet:scenarios
export const SCENARIOS: Scenario[] = [
  {
    id: 'monolith',
    name: t('Monólito', 'Monolith'),
    summary: t(
      'Uma única aplicação com todos os módulos, replicada em 2 instâncias, sobre um banco compartilhado. Simples de implantar e depurar; escala e falha como um bloco só.',
      'A single application holding every module, replicated in 2 instances over a shared database. Simple to deploy and debug; it scales and fails as one block.',
    ),
    lessons: [
      t('Aumente a taxa de requisições: quando a utilização passa de ~80%, as filas crescem e o p95 dispara bem antes do p50.', 'Raise the request rate: once utilization passes ~80%, queues build up and p95 explodes long before p50.'),
      t('Derrube uma instância: toda a aplicação perde metade da capacidade, não só um módulo.', 'Take an instance down: the whole application loses half its capacity, not just one module.'),
    ],
    nodes: [
      CLIENT(),
      node('frontend', 'frontend', t('Frontend (SPA)', 'Frontend (SPA)'), 1, 1, { capacity: 100, latency: 4, queueSize: 200 }),
      node('app', 'service', t('Monólito', 'Monolith'), 2, 1, { instances: 2, capacity: 4, latency: 80, failure: 0.01, queueSize: 20 }),
      DB('db', 3, 1),
    ],
    edges: [
      ['client', 'frontend', 'sync'],
      ['frontend', 'app', 'sync'],
      ['app', 'db', 'sync'],
    ],
    requestTypes: [
      { id: 'page', label: t('Páginas e compras', 'Pages and purchases'), weight: 1, plan: [{ type: 'call', station: 'frontend' }, { type: 'call', station: 'app' }, { type: 'call', station: 'db' }] },
    ],
    focus: 'app',
    defaults: { rps: 40, timeout: 2000 },
    network: 30,
  },
  {
    id: 'microservices',
    name: t('Microsserviços com BFF e API Gateway', 'Microservices with BFF and API Gateway'),
    summary: t(
      'O BFF adapta as respostas para a web; o API Gateway roteia para serviços independentes, cada um com seu banco. Navegação e checkout seguem caminhos diferentes.',
      'The BFF shapes responses for the web; the API Gateway routes to independent services, each with its own database. Browsing and checkout follow different paths.',
    ),
    lessons: [
      t('Suba a falha do serviço de pagamentos para 50%: só o checkout é afetado; a navegação continua saudável (isolamento de falhas).', 'Raise the payments failure rate to 50%: only checkout is affected; browsing stays healthy (fault isolation).'),
      t('Cada salto de rede soma latência: o checkout atravessa mais serviços e tem p95 maior.', 'Every network hop adds latency: checkout crosses more services and has a higher p95.'),
    ],
    nodes: [
      CLIENT(),
      node('bff', 'bff', t('BFF Web', 'Web BFF'), 1, 1, { instances: 2, capacity: 30, latency: 8, queueSize: 100 }),
      node('gateway', 'gateway', t('API Gateway', 'API Gateway'), 2, 1, { capacity: 80, latency: 4, queueSize: 200 }),
      node('catalog', 'service', t('Serviço de catálogo', 'Catalog service'), 3, 0, { instances: 2, capacity: 6, latency: 40, queueSize: 30 }),
      DB('catalog-db', 4, 0, t('Banco do catálogo', 'Catalog DB'), 10),
      node('orders', 'service', t('Serviço de pedidos', 'Orders service'), 3, 2, { instances: 2, capacity: 4, latency: 50, queueSize: 30 }),
      node('payments', 'service', t('Serviço de pagamentos', 'Payments service'), 4, 2, { instances: 2, capacity: 4, latency: 80, failure: 0.02, queueSize: 30 }),
      DB('orders-db', 5, 2, t('Banco de pedidos', 'Orders DB'), 15),
    ],
    edges: [
      ['client', 'bff', 'sync'],
      ['bff', 'gateway', 'sync'],
      ['gateway', 'catalog', 'sync'],
      ['catalog', 'catalog-db', 'sync'],
      ['gateway', 'orders', 'sync'],
      ['orders', 'payments', 'sync'],
      ['payments', 'orders-db', 'sync'],
    ],
    requestTypes: [
      {
        id: 'browse',
        label: t('Navegação', 'Browsing'),
        weight: 7,
        plan: [{ type: 'call', station: 'bff' }, { type: 'call', station: 'gateway' }, { type: 'call', station: 'catalog' }, { type: 'call', station: 'catalog-db' }],
      },
      {
        id: 'checkout',
        label: t('Checkout', 'Checkout'),
        weight: 3,
        plan: [
          { type: 'call', station: 'bff' },
          { type: 'call', station: 'gateway' },
          { type: 'call', station: 'orders' },
          { type: 'call', station: 'payments' },
          { type: 'call', station: 'orders-db' },
        ],
      },
    ],
    focus: 'payments',
    defaults: { rps: 50, timeout: 2000 },
    network: 25,
  },
  {
    id: 'load-balancer',
    name: t('Load Balancer', 'Load Balancer'),
    summary: t(
      'Três instâncias atrás de um balanceador; a terceira está degradada (3× mais lenta). A estratégia de balanceamento decide quanto tráfego cai nela.',
      'Three instances behind a load balancer; the third one is degraded (3× slower). The balancing strategy decides how much traffic lands on it.',
    ),
    lessons: [
      t('Com round-robin, 1/3 das requisições espera na fila do nó lento: veja o p95/p99.', 'With round-robin, 1/3 of the requests wait in the slow node\'s queue: watch p95/p99.'),
      t('Troque para least-connections: o nó lento recebe menos tráfego porque acumula conexões.', 'Switch to least-connections: the slow node gets less traffic because it piles up connections.'),
    ],
    nodes: [
      CLIENT(),
      node('lb', 'lb', t('Load Balancer', 'Load Balancer'), 1, 1, { capacity: 1000, latency: 1, queueSize: 1000 }),
      node('app', 'service', t('Aplicação', 'Application'), 2, 1, { instances: 3, capacity: 4, latency: 60, queueSize: 40, slowFactors: [1, 1, 3] }),
      DB('db', 3, 1),
    ],
    edges: [
      ['client', 'lb', 'sync'],
      ['lb', 'app', 'sync'],
      ['app', 'db', 'sync'],
    ],
    requestTypes: [{ id: 'request', label: t('Requisições', 'Requests'), weight: 1, plan: [{ type: 'call', station: 'lb' }, { type: 'call', station: 'app' }, { type: 'call', station: 'db' }] }],
    focus: 'app',
    defaults: { rps: 90, timeout: 2000 },
    network: 25,
  },
  {
    id: 'circuit-breaker',
    name: t('Circuit Breaker', 'Circuit Breaker'),
    summary: t(
      'O serviço de pedidos chama uma API externa de frete que está falhando devagar (cada falha leva ~8× a latência normal). Um Circuit Breaker protege a chamada e responde com um fallback.',
      'The orders service calls an external shipping API that is failing slowly (each failure takes ~8× the normal latency). A Circuit Breaker guards the call and answers with a fallback.',
    ),
    lessons: [
      t('Com o breaker aberto, as respostas viram fallback rápido em vez de esperar a API lenta: o p95 cai e os timeouts somem.', 'With the breaker open, responses become fast fallbacks instead of waiting on the slow API: p95 drops and timeouts disappear.'),
      t('Desligue o breaker para comparar; depois reduza a falha da API e veja o half-open fechar o circuito.', 'Turn the breaker off to compare; then lower the API failure rate and watch half-open close the circuit.'),
    ],
    nodes: [
      CLIENT(),
      node('svc', 'service', t('Serviço de pedidos', 'Orders service'), 1, 1, { instances: 2, capacity: 20, latency: 20, queueSize: 60 }),
      node('external', 'external', t('API de frete (externa)', 'Shipping API (external)'), 2, 1, { capacity: 12, latency: 120, failure: 0.6, failSlow: 8, queueSize: 60 }),
    ],
    edges: [
      ['client', 'svc', 'sync'],
      ['svc', 'external', 'sync'],
    ],
    requestTypes: [
      {
        id: 'quote',
        label: t('Cotação de frete', 'Shipping quote'),
        weight: 1,
        plan: [{ type: 'call', station: 'svc' }, { type: 'breaker', until: 3 }, { type: 'call', station: 'external' }],
      },
    ],
    focus: 'external',
    defaults: { rps: 20, timeout: 1500 },
    breaker: { window: 20, minCalls: 10, threshold: 0.5, openMs: 5000, halfOpenCalls: 3 },
    network: 30,
  },
  {
    id: 'event-driven',
    name: t('Arquitetura orientada a eventos', 'Event-driven architecture'),
    summary: t(
      'A API grava o pedido como evento no broker e responde na hora; consumidores processam a fila de forma assíncrona. O cliente não espera o processamento pesado.',
      'The API writes the order as an event to the broker and answers right away; consumers process the queue asynchronously. The client does not wait for the heavy work.',
    ),
    lessons: [
      t('A latência do cliente fica baixa mesmo com consumidores lentos; o custo aparece como backlog na fila.', 'Client latency stays low even with slow consumers; the cost shows up as queue backlog.'),
      t('Suba a taxa acima da vazão dos consumidores (instâncias × capacidade ÷ latência) e veja o backlog crescer; adicione instâncias para drenar.', 'Push the rate above consumer throughput (instances × capacity ÷ latency) and watch the backlog grow; add instances to drain it.'),
    ],
    nodes: [
      CLIENT(),
      node('api', 'service', t('API de pedidos', 'Orders API'), 1, 1, { instances: 2, capacity: 10, latency: 30, queueSize: 50 }),
      node('broker', 'broker', t('Broker (tópico)', 'Broker (topic)'), 2, 1, { capacity: 100, latency: 5, queueSize: 500 }),
      { id: 'queue', kind: 'queue', label: t('Fila de mensagens', 'Message queue'), x: 3, y: 1, mirrorQueueOf: 'workers' },
      node('workers', 'worker', t('Consumidores', 'Consumers'), 4, 1, { instances: 2, capacity: 2, latency: 200, queueSize: 5000 }),
      DB('db', 5, 1),
    ],
    edges: [
      ['client', 'api', 'sync'],
      ['api', 'broker', 'sync'],
      ['broker', 'queue', 'async'],
      ['queue', 'workers', 'async'],
      ['workers', 'db', 'sync'],
    ],
    requestTypes: [{ id: 'order', label: t('Novo pedido', 'New order'), weight: 1, plan: [{ type: 'call', station: 'api' }, { type: 'publish', station: 'broker', asyncPlan: 'process' }] }],
    asyncPlans: { process: [{ type: 'call', station: 'workers' }, { type: 'call', station: 'db' }] },
    focus: 'workers',
    defaults: { rps: 15, timeout: 2000 },
    network: 30,
  },
  {
    id: 'cache-aside',
    name: t('Cache aside', 'Cache aside'),
    summary: t(
      'A aplicação consulta o cache primeiro; no miss, lê do banco e grava no cache (LRU, 150 chaves, TTL de 30 s). As chaves seguem uma distribuição Zipf: poucas são muito populares.',
      'The application checks the cache first; on a miss it reads from the database and writes to the cache (LRU, 150 keys, 30 s TTL). Keys follow a Zipf distribution: a few are very popular.',
    ),
    lessons: [
      t('No início o cache está frio: quase tudo vai ao banco. A taxa de acerto sobe e a carga no banco cai.', 'At first the cache is cold: almost everything hits the database. The hit ratio climbs and database load drops.'),
      t('Deixe o banco lento (latência alta): o p50 continua baixo (acertos) e o p95 mostra os misses.', 'Make the database slow (high latency): p50 stays low (hits) while p95 shows the misses.'),
    ],
    nodes: [
      CLIENT(),
      node('api', 'service', t('API de produtos', 'Products API'), 1, 1, { instances: 2, capacity: 10, latency: 15, queueSize: 50 }),
      node('cache', 'cache', t('Cache em memória', 'In-memory cache'), 2, 0, { capacity: 200, latency: 2, queueSize: 500 }),
      DB('db', 2, 2, t('Banco de dados', 'Database'), 60),
    ],
    edges: [
      ['client', 'api', 'sync'],
      ['api', 'cache', 'sync'],
      ['api', 'db', 'sync'],
    ],
    requestTypes: [
      {
        id: 'read',
        label: t('Leitura de produto', 'Product read'),
        weight: 1,
        plan: [{ type: 'call', station: 'api' }, { type: 'cache', station: 'cache', skipTo: 4 }, { type: 'call', station: 'db' }, { type: 'fill', station: 'cache' }],
      },
    ],
    focus: 'db',
    defaults: { rps: 60, timeout: 2000 },
    cache: { capacity: 150, ttl: 30000, keys: 1000 },
    network: 25,
  },
  {
    id: 'retry-backoff',
    name: t('Retry com backoff exponencial', 'Retry with exponential backoff'),
    summary: t(
      'O cliente repete chamadas que falharam até 4 tentativas, esperando 100 ms, 200 ms, 400 ms… com jitter aleatório. O serviço falha em 30% das chamadas.',
      'The client retries failed calls up to 4 attempts, waiting 100 ms, 200 ms, 400 ms… with random jitter. The service fails 30% of calls.',
    ),
    lessons: [
      t('Com retry, a taxa de sucesso sobe de ~70% para ~99%, mas as tentativas por segundo passam da taxa de requisições (amplificação de carga).', 'With retries, success rises from ~70% to ~99%, but attempts per second exceed the request rate (load amplification).'),
      t('Suba a taxa até saturar o serviço: as retentativas pioram a fila (retry storm). Sem jitter, as tentativas chegam sincronizadas.', 'Raise the rate until the service saturates: retries make the queue worse (retry storm). Without jitter, attempts arrive in sync.'),
    ],
    nodes: [
      CLIENT(),
      node('svc', 'service', t('Serviço instável', 'Flaky service'), 1, 1, { instances: 2, capacity: 4, latency: 50, failure: 0.3, queueSize: 20 }),
      DB('db', 2, 1),
    ],
    edges: [
      ['client', 'svc', 'sync'],
      ['svc', 'db', 'sync'],
    ],
    requestTypes: [{ id: 'call', label: t('Chamadas', 'Calls'), weight: 1, plan: [{ type: 'call', station: 'svc' }, { type: 'call', station: 'db' }] }],
    focus: 'svc',
    defaults: { rps: 40, timeout: 3000 },
    retry: { maxAttempts: 4, baseDelay: 100, jitter: true },
    network: 25,
  },
  {
    id: 'autoscaling',
    name: t('Escalabilidade horizontal', 'Horizontal scaling'),
    summary: t(
      'Um autoescalador observa a utilização da aplicação a cada segundo: acima de 75% por 3 s adiciona uma instância (que leva 3 s para aquecer); abaixo de 30% por 6 s remove uma, drenando antes.',
      'An autoscaler checks application utilization every second: above 75% for 3 s it adds an instance (which takes 3 s to warm up); below 30% for 6 s it removes one, draining it first.',
    ),
    lessons: [
      t('Suba a taxa para 150 req/s: a fila cresce enquanto as novas instâncias aquecem, depois a latência volta ao normal.', 'Raise the rate to 150 req/s: the queue grows while new instances warm up, then latency returns to normal.'),
      t('Baixe a taxa: o autoescalador remove instâncias aos poucos para não oscilar.', 'Lower the rate: the autoscaler removes instances gradually to avoid flapping.'),
    ],
    nodes: [
      CLIENT(),
      node('lb', 'lb', t('Load Balancer', 'Load Balancer'), 1, 1, { capacity: 1000, latency: 1, queueSize: 1000 }),
      node('app', 'service', t('Aplicação', 'Application'), 2, 1, { instances: 1, capacity: 4, latency: 80, queueSize: 40 }),
      DB('db', 3, 1),
    ],
    edges: [
      ['client', 'lb', 'sync'],
      ['lb', 'app', 'sync'],
      ['app', 'db', 'sync'],
    ],
    requestTypes: [{ id: 'request', label: t('Requisições', 'Requests'), weight: 1, plan: [{ type: 'call', station: 'lb' }, { type: 'call', station: 'app' }, { type: 'call', station: 'db' }] }],
    focus: 'app',
    defaults: { rps: 30, timeout: 2500 },
    autoscale: { min: 1, max: 8, high: 0.75, low: 0.3, upChecks: 3, downChecks: 6, warmup: 3000 },
    network: 25,
  },
];
// #endregion

/** Ajustes iniciais de um cenário (a estação em foco define latência, falha etc.) */
export function defaultSettings(s: Scenario): Settings {
  const focus = s.nodes.find((n) => n.id === s.focus)!.station!;
  return {
    rps: s.defaults.rps,
    timeout: s.defaults.timeout,
    latency: focus.latency,
    failure: focus.failure,
    instances: focus.instances,
    capacity: focus.capacity,
    queueSize: focus.queueSize,
    lb: 'round-robin',
  };
}
